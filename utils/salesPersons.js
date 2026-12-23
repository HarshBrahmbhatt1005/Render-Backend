// Keep this list in sync with the Customer Login Form sales options.
export const SALES_PERSON_NAMES = [
  "Vinay Mishra",
  "Robins Kapadia",
  "Dharmesh Bhavsar",
  "Hardik Bhavsar",
  "Dhaval Kataria",
  "Parag Shah",
  "Harsh Brahmbhatt",
  "Dharmik Bhavsar",
  "Aditya Bhavsar",
];

export const isSalesPersonName = (value) => (
  value === undefined || value === null || (
    typeof value === "string" && (value === "" || SALES_PERSON_NAMES.includes(value))
  )
);
