// Seasons and the calendar: four seasons of five days each, a day counter inside the
// season, the weather for the day, and which crops each season rewards. The calendar
// is drawn in the header on every screen, so the season choice is always visible.

import { TUNING } from './config.js';

export const SEASONS = [
  { name: 'Spring', icon: '🌱', colour: '#7fbf5a', sky: '#bfe3a8' },
  { name: 'Summer', icon: '☀️', colour: '#f2a71b', sky: '#ffe08a' },
  { name: 'Autumn', icon: '🍂', colour: '#d97b29', sky: '#f2c48a' },
  { name: 'Winter', icon: '❄️', colour: '#6fa8d8', sky: '#d8ecf7' },
];

export const WEATHERS = [
  { name: 'Sunny', icon: '☀️', rain: false },
  { name: 'Cloudy', icon: '☁️', rain: false },
  { name: 'Rain', icon: '🌧️', rain: true },
];

/** The season for an absolute day number (day 1 is the first day of Spring). */
export function seasonForDay(day) {
  const index = Math.floor((day - 1) / TUNING.seasonDays) % SEASONS.length;
  return SEASONS[index];
}

/** Day number inside the current season, 1-based. */
export function dayInSeason(day) {
  return ((day - 1) % TUNING.seasonDays) + 1;
}

export function daysLeftInSeason(day) {
  return TUNING.seasonDays - dayInSeason(day) + 1;
}

export function nextSeason(day) {
  const index = Math.floor((day - 1) / TUNING.seasonDays) % SEASONS.length;
  return SEASONS[(index + 1) % SEASONS.length];
}

/** Year number, 1-based: a full cycle of four seasons is one year. */
export function yearForDay(day) {
  return Math.floor((day - 1) / (TUNING.seasonDays * SEASONS.length)) + 1;
}

/** Pick tomorrow's weather from the seeded random source. */
export function rollWeather(random) {
  const roll = random();
  if (roll < 0.5) return WEATHERS[0];
  if (roll < 0.8) return WEATHERS[1];
  return WEATHERS[2];
}

/** One line describing the calendar, for the header and the day summary. */
export function calendarLine(day) {
  const season = seasonForDay(day);
  return `${season.icon} ${season.name} · Day ${dayInSeason(day)} of ${TUNING.seasonDays} · ${daysLeftInSeason(day)} left`;
}
