import { Component } from '@angular/core';
import { ChatService } from '../chat-service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './chat.html',
  styleUrls: ['./chat.css']
})
export class ChatComponent {
  users: any[] = [];
  currentUser: any;
  selectedUser: any;
  roomId!: number;
  messages: any[] = [];
  messageText = '';
  userName = '';
  password = ''; // new field

  constructor(private chatService: ChatService) { }

  ngOnInit(): void {
    this.chatService.startConnection();
  }

  register(): void {
    if (this.userName.trim() && this.password.trim()) {
      this.chatService.registerUser(this.userName, this.password).subscribe(user => {
        this.currentUser = user;
        console.log('Registered:', user);
        this.loadUsers();
      }, err => {
        alert('Registration failed: ' + err.error);
      });
    }
  }

  login(): void {
    if (this.userName.trim() && this.password.trim()) {
      this.chatService.loginUser({ userName: this.userName, password: this.password })
        .subscribe(user => {
          this.currentUser = user;
          console.log('Logged in:', user);
          this.loadUsers();
        }, err => {
          alert('Login failed: ' + err.error);
        });
    }
  }


  loadUsers(): void {
    this.chatService.getAllUsers().subscribe(users => this.users = users);
  }

  startChat(otherUser: any): void {
    this.selectedUser = otherUser;
    this.chatService.createOrGetRoom(this.currentUser.id, otherUser.id).subscribe(room => {
      this.roomId = room.roomId;

      // Load history via SignalR
      this.chatService.joinRoom(this.roomId, this.currentUser.id, (history) => {
        this.messages = history;
      });

      // Listen for live messages
      this.chatService.listenForMessages((msg) => {
        this.messages.push(msg);
      });
    });
  }

  sendMessage(): void {
    if (this.messageText.trim()) {
      this.chatService.sendMessage(this.roomId, this.currentUser.id, this.messageText);
      this.messageText = '';
    }
  }
}
