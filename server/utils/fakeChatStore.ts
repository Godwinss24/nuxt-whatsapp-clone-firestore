import { Conversation } from "~/types";

// Fake store for preview only
export function useChatsStore() {
	return {
		selectedConversation: {
			_id: 'conv123',
			image: 'https://i.pravatar.cc/150?img=5',
			participants: ['user1', 'user2'],
			isGroup: true,
			name: 'John Doe',
			isOnline: true,
			lastMessage: {
			  _id: 'msg1',
			  conversation: 'conv123',
			  content: 'Hey, what’s up?',
			  sender: 'user1'
			}
		  } as Conversation,
		  
		setSelectedConversation: (val: any) => console.log('Reset conversation:', val),
	}
}

export function useMutationInConvex() {
	return {
		generateUploadUrl: async () => 'https://example.com/upload',
		sendImage: async ({ conversation, imgId, sender }) => {
			console.log('Mock sendImage:', { conversation, imgId, sender })
		},
		sendVideo: async ({ conversation, videoId, sender }) => {
			console.log('Mock sendVideo:', { conversation, videoId, sender })
		},
	}
}

export function useGetDataInConvex() {
	return {
		me: ref({ _id: 'user123', name: 'Test User' }),
	}
}
export const formatTime = (isoString: string): string => {
	const date = new Date(isoString);
	return date.toLocaleTimeString([], {
	  hour: '2-digit',
	  minute: '2-digit',
	  hour12: false // 24-hour format
	});
  };
  
export function useGetTokenIdentifier() {
	return {
		tokenIdentifier: 'mock-token-id',
	}
}
