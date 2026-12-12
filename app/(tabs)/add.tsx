import { Redirect } from 'expo-router';

/** Placeholder route so the center tab button can exist; navigation is handled by the custom tab button. */
export default function AddTabPlaceholder() {
  return <Redirect href="/food/add" />;
}
