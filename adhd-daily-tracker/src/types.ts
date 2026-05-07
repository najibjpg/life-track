export interface UserProfile {
  displayName: string;
  dailyCalorieGoal: number;
  dailySleepGoalHours: number;
  dailyStudyGoalMinutes: number;
}

export interface GymWorkout {
  id?: string;
  date: string;
  exerciseName: string;
  isMainLift: boolean;
  sets: {
    weight: number;
    reps: number;
    rpe: number;
    restTime: number;
  }[];
  notes: string;
}

export interface MealEntry {
  id?: string;
  date: string;
  mealName: string;
  foodItems: string;
  calories: number;
}

export interface StudySession {
  id?: string;
  subject: string;
  startTime: string;
  durationMinutes: number;
  notes: string;
  completed: boolean;
}

export interface Medication {
  id?: string;
  name: string;
  dosage: string;
  reminderTimes: string[];
  isActive: boolean;
}

export interface MedicationLog {
  id?: string;
  medicationId: string;
  timestamp: string;
  status: 'taken' | 'missed';
}

export interface SleepLog {
  id?: string;
  bedtime: string;
  wakeTime: string;
  durationHours: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}
