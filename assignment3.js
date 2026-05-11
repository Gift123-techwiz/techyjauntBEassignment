/*Backend Project: The "GigFlow" Pro Onboarding API
Project Scenario
You have been hired as a Junior Backend Developer for GigFlow, a platform connecting independent contractors (freelancers) with local clients. Your task is to build a robust Service Provider Management System.

Instead of a traditional school system, this API handles professional profiles, skill categorization, and a verification workflow.

1. The Data Model (Schema)
Your MongoDB collection should represent a Service Provider with the following fields:

| Field | Type | Details | | :--- | :--- | :--- | | fullName | String | Required, trim whitespace. | | email | String | Required, Unique, lowercase. | | phoneNumber | String | Required. | | skillCategory| String | e.g., 'Web Dev', 'Plumbing', 'Design'. | | gender | String | Enum: ['Male', 'Female', 'Other']. | | address | String | The provider's base of operations. | | isVerified | Boolean| Default: false. |

2. Technical Requirements
Phase A: Setup & Connection
Initialize a Node.js project.
Install express, mongoose, and dotenv.
Connect to a MongoDB database (Atlas or Compass).
Use a .env file to store your PORT and MONGODB_URI.
Phase B: RESTful Endpoints (CRUD)
Implement the following routes:

POST /providers: Create a new profile.
GET /providers: Fetch all profiles.
GET /providers/:id: Fetch a specific profile by ID.
PATCH /providers/:id: Update profile details.
DELETE /providers/:id: Remove a profile.
3. The "Mid-Range" Twist (Logic Tasks)
To successfully complete this project, you must implement the following logic:

Custom Verification Route: Create a dedicated PATCH /providers/:id/verify endpoint. This route should only update the isVerified field to true.
Skill Search: Modify your GET /providers route to allow filtering by skill.
Example: GET /providers?skill=Plumbing should only return providers in that category.
Duplicate Prevention: If a user attempts to register with an email that already exists in the database, return a 409 Conflict status code with a message: "Profile already exists with this email."
Global Error Handling: Implement a middleware function to handle $404$ (Not Found) and $500$ (Server Error) responses gracefully.
4. Submission Deliverables
Source Code: A GitHub repository link or a zipped folder.
Environment File: A .env.example file showing the required variables.
JSON Export: A sample JSON object of a "Verified" provider.*/
const express = require("express");
const morgan = require("morgan");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

//create server
const app = express();

//port
const port = process.env.PORT;

//middleware
app.use(express.json());
app.use(morgan("dev"));

//database url
const dbURL = process.env.MONGODB_URL;

//connect to database
const dbConnect = async (dburl) => {
    try{
        await mongoose.connect(dburl);
        console.log("Connected to databse");
    }catch(err){
        console.error(`Error connecting to database-> ${err}`);

        //This signals to the OS or calling script that the program ended due to an error or abnormal condition.
        process.exit(1);//exit code with error
    }
}

//schema -> blueprint/template
//creating our schema
const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true,
        lowercase: true
    },
    phoneNumber: {
        type: String,
        required: true,
        trim: true
    },
    skillCategory: {
        type: String,
        required: true,
        trim: true
    },
    gender: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        enum: ["male", "female", "other"],
    },
    address: {
        type: String,
        required: true,
        trim: true
    },
    isVerified: {
        type: Boolean,
        default: false
    }
});

//model -> actual thing used to interact with database.
//create model
const User = mongoose.model("User", userSchema);


//add user
app.post("/add-providers", async (req, res)=>{
    const {fullName, email, phoneNumber, skillCategory, gender, address, isVerified} = req.body;
    try{
        if(!fullName || !email || !phoneNumber || !skillCategory || !gender || !address){
            return res.status(400).json({message: "All fields required"});
        }

        //check if user already exist
        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(409).json({message: "User already exists"});
        }

        const newUser = new User({
            fullName,
            email,
            phoneNumber,
            skillCategory,
            gender,
            address,
            isVerified
        });

        await newUser.save();
        return res.status(201).json({message: "User added successfully", user: newUser});
    }catch(err){
        console.log(`Error adding user-> ${err}`);
        return res.status(500).json({message: "Internal Server error"});
    }
});

//get users
app.get("/get-providers", async (req, res)=>{
    try{
        const users = await User.find();
        return res.status(200).json({message: users});
    }catch(err){
        console.log(`Error fetching user-> ${err}`);
        return res.status(500).json({message: "Internal Server error"});
    }
});

//get users by id
app.get("/get-providers/:id", async (req, res)=>{
    const {id} = req.params;

    try{
        const userbyid = await User.findById(id);
        if(!userbyid){
            return res.status(404).json({message: "User not found"});
        }
        return res.status(200).json({message: userbyid});
    }catch(err){
        console.log(`Error fetching user-> ${err}`);
        return res.status(500).json({message: "Internal Server error"});
    }
});

//get user by skillCategory
app.get("/get-providers-by-skillCategory", async (req, res)=>{
    const {skillCategory} = req.query;

    try{
        const userbyskill= await User.find({skillCategory : {$regex: skillCategory, $options: "i"}});
        if(userbyskill === null || userbyskill.length === 0 || userbyskill === undefined){
            return res.status(404).json({message: "User not found"});
        }
        return res.status(200).json({message: userbyskill});
    }catch(err){
        console.log(`Error fetching user-> ${err}`);
        return res.status(500).json({message: "Internal Server error"});
    }
});

//update user isVerified field
app.patch("/verify-providers/:id", async (req, res)=>{
    const {id} = req.params;

    try{
        const updatedUser = await User.findByIdAndUpdate(id, req.body, {new: true});
        if(!updatedUser){
            return res.status(404).json({message: "User not found"});
        }
        return res.status(200).json({message: updatedUser});
    }catch(err){
        console.log(`Error updating user-> ${err}`);
        return res.status(500).json({message: "Internal Server error"});
    }
});

//delete user by id
app.delete("/delete-provider/:id", async (req, res)=>{
    const {id} = req.params;

    try{
        const user = await User.findById(id);
        if(!user){
            return res.status(404).json({message: "User not found"});
        }

        const userYouWantToDelete = user.fullName;
        const deleteUser = await User.findByIdAndDelete(id);
        return res.status(200).json({message: `User ${userYouWantToDelete} deleted successfully`});
    }catch(err){
        console.log(`Error deleting user-> ${err}`);
        return res.status(500).json({message: "Internal Server error"});
    }
});

app.use((req, res)=>{
    return res.status(404).json({message: "Route not found"});
});

//listen for port
app.listen(port, ()=>{
    dbConnect(dbURL);
    console.log(`Server running on ${port}`);
})