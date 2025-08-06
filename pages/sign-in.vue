<script lang="ts" setup>
definePageMeta({ layout: 'auth' });

import type { User } from '~/interfaces/user';
import * as z from 'zod';
import { useForm, Field } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { getAuth, signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword } from 'firebase/auth';

const schema = z.object({
    email: z.string({ message: 'Email cannot be empty' }).email('Provide a valid email'),
    password: z.string({ message: 'Password cannot be empty' }).min(8, 'Must be at least 8 characters').regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])/,
        'Password must contain uppercase, lowercase, number, and special character'),
});

const { $app, $toast,$db } = useNuxtApp();

type Schema = z.output<typeof schema>;

const initialValues: Schema = {
    email: '',
    password: '',
};

const { handleSubmit, isSubmitting } = useForm({
    validationSchema: toTypedSchema(schema),
    initialValues,
});

const {createUser, findUserByEmail} = useFirebase();

const isLoading = ref(false);

const passwordFieldType = ref('text');

const togglePasswordType = () => {
    if (passwordFieldType.value === 'text') {
        passwordFieldType.value = 'password';
    } else {
        passwordFieldType.value = 'text';
    }
};


const initiateLoginWithGoogle = async () => {
  isLoading.value = true;

  try {
    const { $app } = useNuxtApp();
    const auth = getAuth($app);
    const provider = new GoogleAuthProvider();

    const userCredentials = await signInWithPopup(auth, provider);
    const user = userCredentials.user;

    if (!user.email) {
      $toast.error('Email not found');
      isLoading.value = false;
      return;
    }



    // 🔍 Check if user exists in Firestore
    const userProfile = await findUserByEmail($db, user.email);

    console.log(userProfile)

    if (!userProfile) {
      // Optional: redirect to onboarding or handle missing profile
      $toast.warning('User not found. Please sign up.');
      await navigateTo('/sign-up');
      return 
    }

        // 🔐 Get ID token
    const idToken = await user.getIdToken();
    const tokenCookie = useCookie('token');
    const emailCookie = useCookie('email');
    tokenCookie.value = idToken;
    emailCookie.value = user.email;

    $toast.success('Login Successful');
    await navigateTo('/');
  } catch (error: any) {
    switch (error.code) {
      case 'auth/user-not-found':
        $toast.error('No user found with this email.');
        break;
      case 'auth/wrong-password':
        $toast.error('Incorrect password.');
        break;
      case 'auth/invalid-email':
        $toast.error('Invalid email format.');
        break;
      case 'auth/user-disabled':
        $toast.error('This user account has been disabled.');
        break;
      default:
        $toast.error('Login failed. Please try again.');
        console.error(error);
    }
  } finally {
    isLoading.value = false;
  }
};


const onSubmit = handleSubmit(async (data: Schema) => {
  const { email, password } = data;

  try {
    const auth = getAuth($app);
    const userCredentials = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredentials.user;



    // 🔍 Find user profile in Firestore
    const userProfile = await findUserByEmail($db, email);

    if (!userProfile) {
      $toast.warning('User not found. Please sign up.');
      // Optional redirect:
      await navigateTo('/sign-up');
    }

    const idToken = await user.getIdToken();
    const tokenCookie = useCookie('token');
    const emailCookie = useCookie('email');
    emailCookie.value = user.email;
    tokenCookie.value = idToken;

    $toast.success('Login successful');
    await navigateTo('/');
  } catch (error: any) {
    switch (error.code) {
      case 'auth/user-not-found':
        $toast.error('No user found with this email.');
        break;
      case 'auth/wrong-password':
        $toast.error('Incorrect password.');
        break;
      case 'auth/invalid-email':
        $toast.error('Invalid email format.');
        break;
      case 'auth/invalid-credential':
        $toast.error('Incorrect password or email.');
        break;
      case 'auth/user-disabled':
        $toast.error('This user account has been disabled.');
        break;
      default:
        $toast.error('Login failed. Please try again.');
        console.error(error);
    }
  }
});

</script>

<template>
    <div>
        <section class="bg-gray-50 dark:bg-gray-900">

            <div
                class="w-full bg-white rounded-lg shadow dark:border md:mt-0 sm:max-w-md xl:p-0 dark:bg-gray-800 dark:border-gray-700">
                <div class="p-6 space-y-4 md:space-y-6 sm:p-8">
                    <h1
                        class="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white">
                        Sign in to your account
                    </h1>
                    <form @submit="onSubmit" class="space-y-4 md:space-y-6" action="#">
                        <div>
                            <Field v-slot="{ field, errorMessage }" name="email">
                                <label for="email"
                                    class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Your
                                    email</label>
                                <input v-bind="field" type="email" name="email" id="email"
                                    class="bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                                    placeholder="name@company.com">
                                <span v-if="errorMessage" class="text-red-500 text-sm">{{ errorMessage }}</span>
                            </Field>
                        </div>
                        <div>
                            <Field v-slot="{ field, errorMessage }" name="password">
                                <label for="password"
                                    class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Password</label>
                                <input v-bind="field" type="password" name="password" id="password"
                                    placeholder="••••••••"
                                    class="bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                                <span v-if="errorMessage" class="text-red-500 text-sm">{{ errorMessage }}</span>
                            </Field>
                        </div>
                        <div class="flex items-center justify-between">
                            <div class="flex items-start">
                                <div class="flex items-center h-5">
                                    <input id="remember" aria-describedby="remember" type="checkbox"
                                        class="w-4 h-4 border border-gray-300 rounded bg-gray-50 focus:ring-3 focus:ring-primary-300 dark:bg-gray-700 dark:border-gray-600 dark:focus:ring-primary-600 dark:ring-offset-gray-800">
                                </div>
                                <div class="ml-3 text-sm">
                                    <label for="remember" class="text-gray-500 dark:text-gray-300">Remember me</label>
                                </div>
                            </div>
                            <a href="#"
                                class="text-sm font-medium text-primary-600 hover:underline dark:text-primary-500">Forgot
                                password?</a>
                        </div>
                        <button type="submit"
                            class="w-full text-white bg-primary hover:bg-primary focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">Sign
                            in</button>
                        <button @click="initiateLoginWithGoogle" type="button"
                            class="w-full border-2  focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">
                            Continue with Google
                        </button>
                        <p class="text-sm font-light text-gray-500 dark:text-gray-400">
                            Don’t have an account yet? <NuxtLink to="/sign-up"
                                class="font-medium text-primary-600 hover:underline dark:text-primary-500">Sign up
                            </NuxtLink>
                        </p>
                    </form>
                </div>
            </div>
        </section>
    </div>
</template>
