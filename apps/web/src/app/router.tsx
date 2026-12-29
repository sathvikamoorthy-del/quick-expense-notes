// Scaffold-owned glue file (STORY-105). Modules register at the markers below; do not edit the marked lines by hand.
// knm:imports
import { Navigate } from 'react-router-dom';
import { EntryBox } from '../entries/EntryBox'; // app route (WI-029), not a module
import { RequireAuth } from '../auth/RequireAuth'; // app route guard (WI-039), not a module
import { SignIn } from '../auth/SignIn'; // app route (WI-039), not a module
import { MonthlySummary } from '../summary/MonthlySummary'; // app route (WI-049), not a module
import { SavedEntries } from '../saved/SavedEntries'; // app route (WI-052), not a module

export const router = [
  // knm:entries
  // knm:entries-end
  { id: 'home', path: '/', element: <Navigate to="/entries?demo=1" replace /> },
  { id: 'sign-in', path: '/sign-in', element: <SignIn /> },
  { id: 'entries', path: '/entries', element: <RequireAuth><EntryBox /></RequireAuth> },
  { id: 'summary', path: '/summary', element: <RequireAuth><MonthlySummary /></RequireAuth> },
  { id: 'saved-entries', path: '/saved-entries', element: <RequireAuth><SavedEntries /></RequireAuth> },
];
