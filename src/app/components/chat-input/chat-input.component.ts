import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, SendHorizontal } from 'lucide-angular';

@Component({
  selector: 'app-chat-input',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './chat-input.component.html',
})
export class ChatInputComponent {
  readonly disabled = input<boolean>(false);
  readonly send = output<string>();

  readonly SendIcon = SendHorizontal;
  
  message = signal('');

  handleSubmit(event?: Event) {
    if (event) {
      event.preventDefault();
    }
    
    const trimmedMessage = this.message().trim();
    if (!trimmedMessage || this.disabled()) return;

    this.send.emit(trimmedMessage);
    this.message.set('');
  }

  handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.handleSubmit();
    }
  }
}
