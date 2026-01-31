import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { TaskContextType, Task, Project, User } from '../types';
import { useAuth } from './AuthContext';

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider = ({ children }: { children: ReactNode }) => {
  const { currentUser } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    if (!currentUser) {
      setTasks([]);
      setProjects([]);
      return;
    }

    const tasksQuery = query(collection(db, 'tasks'), where('createdBy', '==', currentUser.id));
    const unsubscribeTasks = onSnapshot(tasksQuery, (snapshot) => {
      const tasksData: Task[] = [];
      snapshot.forEach((docSnap) => {
        tasksData.push({
          id: docSnap.id,
          ...docSnap.data(),
        } as Task);
      });
      setTasks(tasksData);
    });

    const projectsQuery = query(collection(db, 'projects'), where('createdBy', '==', currentUser.id));
    const unsubscribeProjects = onSnapshot(projectsQuery, (snapshot) => {
      const projectsData: Project[] = [];
      snapshot.forEach((docSnap) => {
        projectsData.push({
          id: docSnap.id,
          ...docSnap.data(),
        } as Project);
      });
      setProjects(projectsData);
    });

    return () => {
      unsubscribeTasks();
      unsubscribeProjects();
    };
  }, [currentUser]);

  useEffect(() => {
    const fetchUsers = async () => {
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const usersData: User[] = [];
      usersSnapshot.forEach((docSnap) => {
        usersData.push({
          id: docSnap.id,
          ...docSnap.data(),
        } as User);
      });
      setUsers(usersData);
    };

    fetchUsers();
  }, []);

  const addTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'comments'>) => {
    if (!currentUser) return;

    try {
      await addDoc(collection(db, 'tasks'), {
        ...taskData,
        createdBy: currentUser.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        comments: [],
      });
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const updateTask = async (id: string, updates: Partial<Task>) => {
    try {
      const taskRef = doc(db, 'tasks', id);
      await updateDoc(taskRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', id));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const addComment = async (taskId: string, text: string) => {
    if (!currentUser) return;

    try {
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;

      const newComment = {
        id: `comment${Date.now()}`,
        userId: currentUser.id,
        text,
        date: new Date().toISOString(),
      };

      await updateDoc(doc(db, 'tasks', taskId), {
        comments: [...task.comments, newComment],
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const addProject = async (projectData: Omit<Project, 'id' | 'taskCount'>) => {
    if (!currentUser) return;

    try {
      await addDoc(collection(db, 'projects'), {
        ...projectData,
        createdBy: currentUser.id,
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error adding project:', error);
    }
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    try {
      const projectRef = doc(db, 'projects', id);
      await updateDoc(projectRef, updates);
    } catch (error) {
      console.error('Error updating project:', error);
    }
  };

  const deleteProject = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'projects', id));
    } catch (error) {
      console.error('Error deleting project:', error);
    }
  };

  const getTaskById = (id: string) => tasks.find(task => task.id === id);
  const getProjectById = (id: string) => projects.find(project => project.id === id);
  const getUserById = (id: string) => users.find(user => user.id === id);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        projects,
        users,
        addTask,
        updateTask,
        deleteTask,
        addComment,
        addProject,
        updateProject,
        deleteProject,
        getTaskById,
        getProjectById,
        getUserById,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within TaskProvider');
  }
  return context;
};
