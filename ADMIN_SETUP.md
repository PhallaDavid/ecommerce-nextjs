# Admin Dashboard Setup Guide

## Overview
This admin dashboard has been created with shadcn/ui components and provides a modern interface for managing your ecommerce store.

## Features
- ✅ Admin login page at `/admin/login`
- ✅ Protected dashboard at `/admin/dashboard`
- ✅ Sidebar navigation with menu items
- ✅ Dashboard overview with statistics
- ✅ Role-based access control

## Setup Instructions

### 1. Laravel Backend Setup

1. **Run the migration to add role field:**
   ```bash
   cd ecommerce-laravel
   php artisan migrate
   ```

2. **Create an admin user:**
   You can create an admin user via Laravel Tinker or by updating an existing user:
   ```bash
   php artisan tinker
   ```
   Then run:
   ```php
   $user = App\Models\User::where('email', 'your-email@example.com')->first();
   $user->role = 'admin';
   $user->save();
   ```

   Or create a new admin user:
   ```php
   App\Models\User::create([
       'name' => 'Admin User',
       'email' => 'admin@example.com',
       'password' => Hash::make('your-password'),
       'role' => 'admin',
       'verify_status' => 'completed'
   ]);
   ```

### 2. Next.js Frontend

The admin dashboard is already set up. Just make sure your Laravel API is running on `http://127.0.0.1:8000`.

### 3. Access the Admin Dashboard

1. Navigate to `http://localhost:3000/admin/login` (or your Next.js URL)
2. Login with your admin credentials
3. You'll be redirected to `/admin/dashboard`

## Admin Routes

- `/admin/login` - Admin login page
- `/admin/dashboard` - Main dashboard (protected)
- `/admin/dashboard/products` - Products management (to be implemented)
- `/admin/dashboard/orders` - Orders management (to be implemented)
- `/admin/dashboard/users` - Users management (to be implemented)
- `/admin/dashboard/analytics` - Analytics (to be implemented)
- `/admin/dashboard/settings` - Settings (to be implemented)

## Authentication

The admin dashboard uses:
- `adminToken` stored in localStorage for authentication
- `adminUser` stored in localStorage for user data
- `isAdmin` flag in localStorage

The dashboard layout automatically checks for admin authentication and redirects to login if not authenticated.

## Notes

- The admin login checks for `role === 'admin'` in the user object returned from the API
- If a user's email contains 'admin', they can also access (fallback check)
- All admin routes are protected and require authentication

