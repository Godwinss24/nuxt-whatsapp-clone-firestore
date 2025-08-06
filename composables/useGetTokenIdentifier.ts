export const useGetTokenIdentifier = () => {
	const { clerkAppDomain } = useRuntimeConfig().public
	// const {  } = useAuth()
	const userId = ref('122333');

	return { tokenIdentifier: clerkAppDomain + '|' + userId.value }
}
