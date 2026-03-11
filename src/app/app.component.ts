import { Component, ElementRef, ViewChild, signal, effect, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatMessageComponent } from './components/chat-message/chat-message.component';
import { ChatInputComponent } from './components/chat-input/chat-input.component';
import { LucideAngularModule, Scale, Home, Moon, Sun, Loader2 } from 'lucide-angular';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ChatMessageComponent, ChatInputComponent, LucideAngularModule],
  templateUrl: './app.component.html',
})
export class AppComponent {
  title = 'datajud';
  
  readonly ScaleIcon = Scale;
  readonly HomeIcon = Home;
  readonly MoonIcon = Moon;
  readonly SunIcon = Sun;
  readonly Loader2Icon = Loader2;

  messages = signal<Message[]>([]);
  isLoading = signal(false);
  isDarkMode = signal(false);

  @HostBinding('class.dark') get darkClass() {
    return this.isDarkMode();
  }

  @ViewChild('messagesEnd') private messagesEndRef!: ElementRef;

  constructor() {
    effect(() => {
      // Monitor current messages updates and schedule a scroll to bottom
      this.messages();
      setTimeout(() => this.scrollToBottom(), 100);
    });

    // Check system preference once
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      this.isDarkMode.set(true);
    }
  }

  private scrollToBottom(): void {
    if (this.messagesEndRef?.nativeElement) {
      this.messagesEndRef.nativeElement.scrollIntoView({ behavior: 'smooth' });
    }
  }

  handleReset(): void {
    this.messages.set([]);
  }

  toggleTheme(): void {
    this.isDarkMode.update(curr => !curr);
  }

  async handleSendMessage(content: string) {
    const userMessage: Message = { role: 'user', content };
    this.messages.update(prev => [...prev, userMessage]);
    this.isLoading.set(true);

    let assistantContent = '';
    
    const updateAssistantMessage = (chunk: string) => {
      assistantContent += chunk;
      this.messages.update(prev => {
        const lastMsg = prev[prev.length - 1];
        if (lastMsg?.role === 'assistant') {
          return prev.map((m, i) => 
            i === prev.length - 1 ? { ...m, content: assistantContent } : m
          );
        }
        return [...prev, { role: 'assistant', content: assistantContent }];
      });
    };

    try {
      // NOTE: You must provide a valid Supabase URL and Publishable Key using Angular environmental variables 
      // Replace these mocked environment getters with your environment files
      // import { environment } from '../environments/environment';
      const VITE_SUPABASE_URL = "http://localhost:54321"; // Or use actual env
      const VITE_SUPABASE_PUBLISHABLE_KEY = "dummy-key"; // Or use actual env

      const chatUrl = `${VITE_SUPABASE_URL}/functions/v1/chat`;
      
      const response = await fetch(chatUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [...this.messages(), userMessage], // send what the user explicitly requested up to now
        }),
      });

      if (!response.ok || !response.body) {
        if (response.status === 429) {
          throw new Error("Limite de requisições excedido. Tente novamente em instantes.");
        }
        if (response.status === 402) {
          throw new Error("Créditos insuficientes. Entre em contato com o administrador.");
        }
        throw new Error("Falha ao iniciar conversa com o assistente");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const deltaContent = parsed.choices?.[0]?.delta?.content;
            if (deltaContent) updateAssistantMessage(deltaContent);
          } catch {
            buffer = line + "\n" + buffer;
            break;
          }
        }
      }

      // Final buffer flush
      if (buffer.trim()) {
        for (let raw of buffer.split("\n")) {
          if (!raw || raw.startsWith(":") || !raw.startsWith("data: ")) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const deltaContent = parsed.choices?.[0]?.delta?.content;
            if (deltaContent) updateAssistantMessage(deltaContent);
          } catch {}
        }
      }

    } catch (error) {
      console.error("Erro:", error);
      
      const errorMessage: Message = {
        role: "assistant",
        content: `Desculpe, ocorreu um erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
      };
      
      this.messages.update((prev) => {
        const lastMsg = prev[prev.length - 1];
        if (lastMsg?.role === "assistant") {
          return prev.slice(0, -1).concat(errorMessage);
        }
        return [...prev, errorMessage];
      });
    } finally {
      this.isLoading.set(false);
    }
  }
}
