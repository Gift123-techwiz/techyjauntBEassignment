// Create an array called bunnies that contains the names of six bunnies.
let bunnies = ["Cuddles", "Butterfly", "Star", "Fluffy", "Lucy", "Snowball"];
console.log("All Original Bunnies:\n" + bunnies.join(", ") + "\n");

//Add a new bunny called Mario to the end of the array.
bunnies.push("Mario");
console.log("After adding Mario at the end:\n" + bunnies.join(", ") + "\n");

//Remove the bunny called Lucy from the array.
bunnies.splice(bunnies.indexOf("Lucy"), 1);
console.log("After removing Lucy:\n" + bunnies.join(", ") + "\n");

//Add a new bunny called Luigi to the beginning of the array.
bunnies.unshift("Luigi");
console.log("After adding Luigi at the beginning:\n" + bunnies.join(", ") + "\n");





