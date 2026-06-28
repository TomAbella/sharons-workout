const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SCOPES = 'https://www.googleapis.com/auth/calendar.events';
const FAMILY_CALENDAR_ID = 'family14104775596974897821@group.calendar.google.com';

export { FAMILY_CALENDAR_ID };

let tokenClient = null;
let accessToken = null;

export function initGoogleAuth(onTokenReceived) {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = () => {
      tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: (response) => {
          if (response.access_token) {
            accessToken = response.access_token;
            onTokenReceived(response.access_token);
          }
        },
      });
      resolve();
    };
    document.head.appendChild(script);
  });
}

export function requestToken() {
  if (tokenClient) {
    tokenClient.requestAccessToken();
  }
}

export function getAccessToken() {
  return accessToken;
}

export function signOut() {
  if (accessToken) {
    window.google.accounts.oauth2.revoke(accessToken);
    accessToken = null;
  }
}

export async function createCalendarEvent({ title, description, startTime, endTime }) {
  const token = getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const event = {
    summary: title,
    description,
    start: { dateTime: startTime.toISOString(), timeZone: 'America/New_York' },
    end: { dateTime: endTime.toISOString(), timeZone: 'America/New_York' },
  };

  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(FAMILY_CALENDAR_ID)}/events`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    }
  );

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Calendar API error');
  }

  return response.json();
}
