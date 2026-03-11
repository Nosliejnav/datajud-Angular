import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Scale, User } from 'lucide-angular';
import MarkdownIt from 'markdown-it';

@Component({
  selector: 'app-chat-message',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './chat-message.component.html',
})
export class ChatMessageComponent {
  readonly role = input.required<'user' | 'assistant'>();
  readonly content = input.required<string>();
  
  readonly ScaleIcon = Scale;
  readonly UserIcon = User;
  
  private md = new MarkdownIt();

  readonly isAssistant = computed(() => this.role() === 'assistant');
  
  readonly formattedContent = computed(() => {
    return this.md.render(this.content() || '');
  });
}
