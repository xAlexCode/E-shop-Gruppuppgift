// The seven wine types. `value` is stored in the database and used in the URL (?type=rott),
// `label` is what the customer sees. The values are Swedish because the
// database in Supabase uses them, and it stays as it is.
export const WINE_TYPES = [
  { value: "rott", label: "Red" },
  { value: "vitt", label: "White" },
  { value: "rose", label: "Rosé" },
  { value: "mousserande", label: "Sparkling" },
  { value: "dessert", label: "Dessert wine" },
  { value: "orange", label: "Orange" },
  { value: "alkoholfritt", label: "Alcohol-free" },
];
