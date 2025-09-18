import * as projectService from '../services/project.service.js';
import { validationResult } from 'express-validator';
import userModel from '../models/user.model.js';

export const createProject = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { name } = req.body;
        // The authenticated user's email is typically attached to req.user by a preceding middleware
        // This is a common pattern in Node.js applications using JWT authentication
        const { email } = req.user; 

        // Find the user using the email from the request object
        const loggedInUser = await userModel.findOne({ email });

        if (!loggedInUser) {
            return res.status(404).send('User not found.');
        }

        const userId = loggedInUser._id;

        const newProject = await projectService.createProject({ userId, name });

        res.status(201).json(newProject);
    } catch (error) {
        console.error(error); // Use console.error for errors
        res.status(400).send(error.message);
    }
};

export const getAllProject = async (req, res) => {
    try{
        const loggedInUser = await userModel.findOne(
            {email:req.user.email});

       const allUserProjects = await projectService.getAllProjectByUserId(
        {userId:loggedInUser._id});

       return res.status(200).json({
        projects:allUserProjects
       });
    }
    catch(error){
        console.error(error); 
       res.status(400).send(error.message);
    }
}


export const addUserToProject = async(req,res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

   try{
    const {projectId , users} = req.body;

    const loggedInUser = await userModel.findOne(
        {email:req.user.email});
    
        if(!loggedInUser){
        return res.status(404).send('User not found.');
    }
    
     const project = await projectService.addUsersToProject({
        projectId,
        users,
        userId:loggedInUser._id
     })

     return res.status(200).json({project});

   }
   catch(error){
    console.error(error);
    res.status(400).send(error.message);
   }

}

export const getProjectById = async(req, res)=>{
    const {projectId} = req.params;

    try{
        const project = await projectService.getProjectById({projectId});

        return res.status(200).json({project});
    }
    catch(err){
        console.log(err);
        res.status(400).json({error:err.message})
    }
}


export const updateFileTree  = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {

        const { projectId, fileTree } = req.body;

        const project = await projectService.updateFileTree({
            projectId,
            fileTree
        })

        return res.status(200).json({
            project
        })

    } catch (err) {
        console.log(err)
        res.status(400).json({ error: err.message })
    }

}