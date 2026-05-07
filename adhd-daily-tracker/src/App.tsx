import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import GymTracker from './pages/GymTracker';
import MealPlanner from './pages/MealPlanner';
import StudySessions from './pages/StudySessions';
import MedicationReminders from './pages/MedicationReminders';
import SleepTracker from './pages/SleepTracker';
import Settings from './pages/Settings';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { path: '/', element: <Dashboard /> },
      { path: '/gym', element: <GymTracker /> },
      { path: '/meals', element: <MealPlanner /> },
      { path: '/study', element: <StudySessions /> },
      { path: '/medication', element: <MedicationReminders /> },
      { path: '/sleep', element: <SleepTracker /> },
      { path: '/settings', element: <Settings /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
