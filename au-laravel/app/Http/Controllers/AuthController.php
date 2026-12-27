<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class AuthController
{
    public function __invoke(Request $request): JsonResponse
    {
        if ($request->isMethod('get')) {
            return response()->json(['user' => $this->userPayload($request->user())]);
        }

        $action = $request->input('action');

        if ($action === 'login') {
            $validator = Validator::make($request->all(), [
                'email' => ['required', 'email'],
                'password' => ['required', 'string'],
            ]);
            if ($validator->fails()) return response()->json(['error' => $validator->errors()->first()], 422);

            if (! Auth::attempt($request->only('email', 'password'))) {
                return response()->json(['error' => 'Email atau kata sandi salah.'], 422);
            }

            $request->session()->regenerate();
            return response()->json(['user' => $this->userPayload($request->user())]);
        }

        if ($action === 'register') {
            $validator = Validator::make($request->all(), [
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'max:255', 'unique:users,email'],
                'password' => ['required', 'string', 'min:8'],
            ], [
                'email.unique' => 'Email ini sudah terdaftar.',
                'password.min' => 'Kata sandi minimal 8 karakter.',
            ]);
            if ($validator->fails()) return response()->json(['error' => $validator->errors()->first()], 422);

            $user = User::create([
                'name' => trim($request->string('name')->toString()),
                'email' => strtolower(trim($request->string('email')->toString())),
                'password' => $request->input('password'),
            ]);
            Auth::login($user);
            $request->session()->regenerate();
            return response()->json(['user' => $this->userPayload($user)]);
        }

        if ($action === 'logout') {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            return response()->json(['success' => true]);
        }

        return response()->json(['error' => 'Aksi autentikasi tidak dikenal.'], 400);
    }

    private function userPayload(?User $user): ?array
    {
        return $user ? ['name' => $user->name, 'email' => $user->email] : null;
    }
}
