import type { IMessage } from "~/types";

/**
 * formatDate
 * @param date_ms
 * @returns
 */
export const formatDate = (date_ms: number) => {
	// Create Date object directly from milliseconds
	const date_obj = new Date(date_ms);
  
	const current_date = new Date();
	current_date.setHours(0, 0, 0, 0);
	const current_time = current_date.getTime();
  
	const provided_date = new Date(date_obj);
	provided_date.setHours(0, 0, 0, 0);
  
	// Today
	if (provided_date.getTime() === current_time) {
	  return date_obj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
	}
  
	// Yesterday
	const yesterday = new Date();
	yesterday.setDate(yesterday.getDate() - 1);
	yesterday.setHours(0, 0, 0, 0);
	if (provided_date.getTime() === yesterday.getTime()) {
	  return 'Yesterday';
	}
  
	// Same week
	if (provided_date.getTime() > current_time - 6 * 24 * 60 * 60 * 1000) {
	  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
	  return days[provided_date.getDay()];
	}
  
	// Else → MM/DD/YYYY
	return (
	  provided_date.getMonth() + 1 +
	  '/' +
	  provided_date.getDate() +
	  '/' +
	  provided_date.getFullYear()
	);
  };
  

/**
 * isSameDay
 * @param timestamp1
 * @param timestamp2
 * @returns
 */
export const isSameDay = (timestamp1: number, timestamp2: number): boolean => {
	const date1 = new Date(timestamp1)
	const date2 = new Date(timestamp2)
	return (
		date1.getFullYear() === date2.getFullYear() &&
		date1.getMonth() === date2.getMonth() &&
		date1.getDate() === date2.getDate()
	)
}

/**
 * Define getRelativeDateTime function
 * @param message
 * @param previousMessage
 * @returns
 */
export const getRelativeDateTime = (message: IMessage, previousMessage: IMessage) => {
	const today = new Date()
	const yesterday = new Date(today)
	yesterday.setDate(yesterday.getDate() - 1)
	const lastWeek = new Date(today)
	lastWeek.setDate(lastWeek.getDate() - 7)

	const messageDate = new Date(message.sender.creationTime)

	if (!previousMessage || !isSameDay(previousMessage.creationTime, messageDate.getTime())) {
		if (isSameDay(messageDate.getTime(), today.getTime())) {
			return 'Today'
		} else if (isSameDay(messageDate.getTime(), yesterday.getTime())) {
			return 'Yesterday'
		} else if (messageDate.getTime() > lastWeek.getTime()) {
			const options: Intl.DateTimeFormatOptions = {
				weekday: 'long',
			}
			return messageDate.toLocaleDateString(undefined, options)
		} else {
			const options: Intl.DateTimeFormatOptions = {
				day: '2-digit',
				month: '2-digit',
				year: 'numeric',
			}
			return messageDate.toLocaleDateString(undefined, options)
		}
	}
}
