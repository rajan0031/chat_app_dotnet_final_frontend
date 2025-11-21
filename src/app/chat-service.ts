import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private hubConnection!: signalR.HubConnection;
  private apiUrl = 'http://localhost:5085/api'; // adjust to your backend port

  constructor(private http: HttpClient) { }

  // Start SignalR connection
  startConnection(): void {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5085/chat') // adjust to backend hub URL
      .withAutomaticReconnect()
      .build();

    this.hubConnection.start()
      .then(() => console.log('SignalR connected'))
      .catch(err => console.error('Error starting SignalR: ', err));
  }

  // REST: register user
  registerUser(userName: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/users/register`, { userName, password });
  }

  // REST: login user
  loginUser(credentials: { userName: string; password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/users/login`, credentials);
  }


  // REST: get all users
  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/users`);
  }

  // REST: create or get room
  createOrGetRoom(userAId: number, userBId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/rooms/create-or-get`, { userAId, userBId });
  }

  // REST: get messages by room
  getMessages(roomId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/messages/${roomId}`);
  }

  // SignalR: join room and load history
  joinRoom(roomId: number, userId: number, callback: (messages: any[]) => void): void {
    this.hubConnection.invoke('JoinRoom', roomId, userId)
      .catch(err => console.error(err));

    this.hubConnection.on('LoadChatHistory', (messages: any[]) => {
      callback(messages);
    });
  }

  // SignalR: listen for new messages
  listenForMessages(callback: (msg: any) => void): void {
    this.hubConnection.on('ReceiveMessage', (msg: any) => {
      callback(msg);
    });
  }

  // SignalR: send message
  sendMessage(roomId: number, senderId: number, text: string): void {
    this.hubConnection.invoke('SendMessageToRoom', roomId, senderId, text)
      .catch(err => console.error(err));
  }
}
