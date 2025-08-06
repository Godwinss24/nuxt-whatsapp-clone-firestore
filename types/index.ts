import type { Id } from '@/convex/_generated/dataModel'

export type Conversation = {
	_id: Id<'conversations'>
	image?: string
	participants: Id<'users'>[]
	isGroup: boolean
	name?: string
	groupImage?: string
	groupName?: string
	admin?: Id<'users'>
	isOnline?: boolean
	lastMessage?: {
		_id: Id<'messages'>
		conversation: Id<'conversations'>
		content: string
		sender: Id<'users'>
	}
}

export interface IMessage {
	content: string
	creationTime: number
	messageType: 'text' | 'image' | 'video'
	sender: {
		id: string
		image: string
		name?: string
		tokenIdentifier: string
		email: string
		creationTime: number
		isOnline: boolean
	}
}


export interface LastMessage {
	sender: string;
	content: string;
	messageType: 'text' | 'image' | 'video';
	creationTime: number;
  }
  
  export interface Chat {
	chatId: string;
	isGroup: boolean;
	isOnline: boolean;
	creationTime: number;
	lastMessage: LastMessage | null;
	members: string[];
	// For individual chat
	name?: string;
	image?: string;
  
	// For group chat
	groupName?: string;
	groupImage?: string;
  }
  