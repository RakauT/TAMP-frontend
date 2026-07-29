// Pure logic, it holds matching rules(to check compatibility between load and truck) FR-05

export function findMatches(load, trucks) {
  return trucks.map((truck) => evaluateMatch(load, truck)).filter((r) => r.eligible);
}

function evaluateMatch(load, truck) {
  const reasons = [];
  let eligible = true;

//Weight Check: If the truck's weight limit is less than the load's weight, it fails. It logs a success or failure message to the array
//match rule 1
  if (truck.capacity < load.weight) {                         
    eligible = false;
    reasons.push(`Truck capacity (${truck.capacity}kg) is below load weight (${load.weight}kg)`);
  } else {
    reasons.push(`Capacity OK: ${truck.capacity}kg covers ${load.weight}kg`);
  }


//Type Check: Verifies if the vehicle type matches the required cargo type.
//match rule 2
  if (truck.type !== load.cargoType) {
    eligible = false;
    reasons.push(`Vehicle type "${truck.type}" does not match cargo type "${load.cargoType}"`);
  } else {
    reasons.push(`Vehicle type matches cargo type`);
  }

  //Location Check: Compares truck location to load pickup origin,converting both strings to lowercase to ignore capitalization errors
  //match rule 4
  if (truck.location.toLowerCase() !== load.origin.toLowerCase()) {
    eligible = false;
    reasons.push(`Truck is in ${truck.location}, load origin is ${load.origin}`);
  } else {
    reasons.push(`Truck location matches load origin`);
  }

  //Time Calculation: Determines mathematically if the truck's working hours and the load's pickup window overlap
  //match rule 3
  const overlap =
    truck.availabilityWindow.start <= load.pickupWindow.end &&
    truck.availabilityWindow.end >= load.pickupWindow.start;
  //Schedule Check: If there is no time overlap, eligibility is set to false. The outcome is added to the log
  if (!overlap) {
    eligible = false;
    reasons.push(`Availability window does not overlap pickup window`);
  } else {
    reasons.push(`Availability window overlaps pickup window`);
  }

  const score = reasons.filter((r) => !r.includes("does not") && !r.includes("below")).length;
  return { truck, eligible, score, reasons };
  //Returns an object containing the original truck data, final eligibility status, compatibility score, and the text log
}