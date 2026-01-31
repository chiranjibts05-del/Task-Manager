# Firebase Setup Guide

Your Task Manager app has been successfully integrated with Firebase Authentication and Firestore Database!

## What Was Changed

1. **Authentication**: Replaced localStorage demo auth with Firebase Authentication
2. **Database**: Replaced localStorage data storage with Firestore real-time database
3. **User Data**: All user data now syncs in real-time across devices

## Firebase Configuration

The Firebase credentials are already configured in `.env.local`:

```
VITE_FIREBASE_API_KEY=AIzaSyCzmJ-FkSjx7oYiit2SFYWi-hovLn-Y8ho
VITE_FIREBASE_AUTH_DOMAIN=task-management-system-c9a45.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=task-management-system-c9a45
VITE_FIREBASE_STORAGE_BUCKET=task-management-system-c9a45.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1046965938063
VITE_FIREBASE_APP_ID=1:1046965938063:web:bab2e6634e81df18788dfa
```

## Required Firebase Console Setup

### 1. Enable Authentication

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `task-management-system-c9a45`
3. Go to **Authentication** → **Sign-in method**
4. Enable **Email/Password** authentication
5. Click **Save**

### 2. Create Firestore Database

1. Go to **Firestore Database** in Firebase Console
2. Click **Create database**
3. Choose **Start in production mode** (we'll add rules next)
4. Select your preferred location
5. Click **Enable**

### 3. Configure Firestore Security Rules

Copy and paste these rules in **Firestore Database** → **Rules**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }

    match /tasks/{taskId} {
      allow read, write: if request.auth != null &&
        (resource == null || resource.data.createdBy == request.auth.uid);
      allow create: if request.auth != null;
    }

    match /projects/{projectId} {
      allow read, write: if request.auth != null &&
        (resource == null || resource.data.createdBy == request.auth.uid);
      allow create: if request.auth != null;
    }
  }
}
```

Click **Publish** to apply the rules.

## Firestore Collections Structure

The app uses three main collections:

### 1. **users** Collection
- Document ID: Firebase Auth UID
- Fields:
  - `name` (string): User's display name
  - `email` (string): User's email
  - `role` (string): User role (member/admin)
  - `createdAt` (string): Account creation date

### 2. **tasks** Collection
- Document ID: Auto-generated
- Fields:
  - `title` (string): Task title
  - `description` (string): Task description
  - `status` (string): pending | in-progress | completed
  - `priority` (string): low | medium | high
  - `assignedTo` (string): User ID of assignee
  - `dueDate` (string): Due date in ISO format
  - `categoryId` (string): Project/category ID
  - `createdBy` (string): User ID of creator
  - `createdAt` (string): Creation timestamp
  - `updatedAt` (string): Last update timestamp
  - `comments` (array): Array of comment objects

### 3. **projects** Collection
- Document ID: Auto-generated
- Fields:
  - `name` (string): Project name
  - `color` (string): Hex color code
  - `createdBy` (string): User ID of creator
  - `createdAt` (string): Creation timestamp

## Running the App

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Open your browser to the provided URL (usually http://localhost:5173)

3. Create a new account using the Sign Up page

4. Start creating tasks and projects!

## Testing Checklist

- [ ] Can create a new account
- [ ] Can log in with created credentials
- [ ] Can create a new task
- [ ] Task appears in the list immediately
- [ ] Can edit a task
- [ ] Can delete a task
- [ ] Can create a project
- [ ] Can assign tasks to projects
- [ ] Can add comments to tasks
- [ ] Can change task status (drag & drop in Kanban view)
- [ ] Can log out
- [ ] Can log back in and see all data persisted

## Important Notes

1. **Real-time Sync**: All changes sync in real-time across all browser tabs and devices
2. **User Isolation**: Each user only sees their own tasks and projects
3. **No Demo Data**: The app starts empty - you need to create your own data
4. **Security**: All data access is protected by Firestore security rules
5. **Team Features**: The "Team" page shows all users who have signed up

## Troubleshooting

### Authentication Errors
- Ensure Email/Password is enabled in Firebase Console
- Check that your Firebase config in `.env.local` is correct

### Firestore Permission Denied
- Verify security rules are published in Firebase Console
- Make sure you're logged in
- Check browser console for detailed error messages

### No Data Showing
- Create a new task to test the connection
- Check Firestore Console to see if data is being saved
- Verify you're logged in with the correct account

## Support

For Firebase-specific issues, refer to:
- [Firebase Authentication Docs](https://firebase.google.com/docs/auth)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Firebase Console](https://console.firebase.google.com/)

Enjoy your real-time task management app!
