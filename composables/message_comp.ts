import type { IMessage } from "~/types"

export const useMyMessage = () => {
    const getMyMessages = ():IMessage[] => {
        return 	[
            {
              _id: 'msg1',
              content: 'Hey there!',
              _creationTime: Date.now() - 300000,
              messageType: 'text',
              sender: {
                _id: 'user1',
                image: 'https://example.com/avatar1.jpg',
                name: 'John Doe',
                tokenIdentifier: 'token1',
                email: 'john@example.com',
                _creationTime: Date.now() - 10000000,
                isOnline: true
              }
            },
            {
              _id: 'msg2',
              content: 'Hi! How are you?',
              _creationTime: Date.now() - 200000,
              messageType: 'text',
              sender: {
                _id: 'user2',
                image: 'https://example.com/avatar2.jpg',
                name: 'Jane Smith',
                tokenIdentifier: 'token2',
                email: 'jane@example.com',
                _creationTime: Date.now() - 9000000,
                isOnline: true
              }
            },
            {
              _id: 'msg3',
              content: 'Check this out!',
              _creationTime: Date.now() - 100000,
              messageType: 'image',
              sender: {
                _id: 'user1',
                image: 'https://example.com/avatar1.jpg',
                name: 'John Doe',
                tokenIdentifier: 'token1',
                email: 'john@example.com',
                _creationTime: Date.now() - 10000000,
                isOnline: true
              }
            }
          ]
          
    }

    return {
        getMyMessages
    }
}