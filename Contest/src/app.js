/**
 * app.js — Bootstrap: Supabase Edition
 */
import { state }         from './core/state.js';
import { router, guards }from './core/router.js';
import { authService }   from './services/authService.js';
import { SplashScreen }  from './screens/SplashScreen.js';
import { OnboardingScreen } from './screens/OnboardingScreen.js';
import { AuthScreen }    from './screens/AuthScreen.js';
import { WaitingScreen } from './screens/WaitingScreen.js';
import { HomeScreen }    from './screens/HomeScreen.js';
import { MembersScreen, EventsScreen, InviteScreen } from './screens/MembersEventsInvite.js';
import { MessagesScreen } from './screens/MessagesScreen.js';
import { ProfileScreen, AdminScreen } from './screens/ProfileAdminScreen.js';

// ── Register routes ─────────────────────────────
function registerRoutes() {
  const approved = guards.requireApproved();
  const adminOnly = guards.requireAdmin();
  const unauth    = guards.unauthOnly();

  router.register('#/splash',     SplashScreen);
  router.register('#/onboarding', OnboardingScreen);
  router.register('#/auth',       AuthScreen,   unauth);
  router.register('#/waiting',    WaitingScreen, guards.requireAuth());
  router.register('#/home',       HomeScreen,   approved);
  router.register('#/members',    MembersScreen, approved);
  router.register('#/events',     EventsScreen, approved);
  router.register('#/messages',   MessagesScreen, approved);
  router.register('#/invite',     InviteScreen, approved);
  router.register('#/profile',    ProfileScreen, approved);
  router.register('#/admin',      AdminScreen,  adminOnly);
}

// ── Boot ────────────────────────────────────────
async function boot() {
  registerRoutes();

  // Restore session
  const hasSession = await authService.restoreSession();
  
  let initialHash = window.location.hash;

  if (hasSession) {
    const user = state.get('user');
    // If user is logged in, don't show splash/onboarding/auth
    const forbidden = ['#/splash', '#/onboarding', '#/auth', ''];
    if (forbidden.includes(initialHash)) {
      if (user?.role === 'admin') initialHash = '#/admin';
      else if (user?.status === 'approved') initialHash = '#/home';
      else initialHash = '#/waiting';
    }
  } else {
    // If not logged in, force splash if they try to access protected area
    if (!initialHash || initialHash === '#/') initialHash = '#/splash';
  }

  // Start router with determined hash
  router.navigate(initialHash || '#/splash');
  window.addEventListener('hashchange', () => router.navigate(window.location.hash));
}

boot();
