import projectModel from '../models/project.model.js';
import mongoose from 'mongoose';

export const createProject = async({userId , name}) => {
    if (!name) {
        throw new Error('Project name is required');
    }
    if (!userId) {
        throw new Error('User ID is required to create a project');
    }

    try {
        const project = await projectModel.create({
            name,
            users: [userId]
        });

        return project;
    } catch (error) {
        if (error.code === 11000 && error.keyPattern && error.keyPattern.name) {
            throw new Error('Project name already exists');
        }
        throw error;
    }
}



export const getAllProjectByUserId = async({userId}) => {
    if (!userId) {
        throw new Error('User ID is required to fetch projects');
    }

    // A simple find is sufficient and clear
    const allUserProjects = await projectModel.find({
        users: userId
    });

    return allUserProjects;
}


export const addUsersToProject = async({projectId , users , userId}) => {
    if (!projectId || !users || !userId) {
        throw new Error('Project ID, a list of users, and a requesting user ID are all required.');
    }

    if (!Array.isArray(users) || users.length === 0) {
        throw new Error('Users must be a non-empty array');
    }
    
    // Efficiently validate all provided IDs
    const allIds = [projectId, userId, ...users];
    for (const id of allIds) {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error(`Invalid ID format: ${id}`);
        }
    }

    // Check if the requesting user has permission to modify the project
    const project = await projectModel.findOne({
        _id: projectId,
        users: userId // Checks if the requesting user is a member of the project
    });

    if (!project) {
        throw new Error('Project not found or you do not have permission to add users.');
    }

    // Use findOneAndUpdate to atomically add new users
    const updatedProject = await projectModel.findOneAndUpdate(
        { _id: projectId },
        { $addToSet: { users: { $each: users } } },
        { new: true }
    );

    return updatedProject;
}

export const getProjectById = async({projectId}) => {
    if(!projectId){
        throw new Error("project id is required")
    }
    if(!mongoose.Types.ObjectId.isValid(projectId)){
        throw new Error("project id is INVALID")
    }

    const project = await projectModel.findOne({
        _id:projectId
    }).populate('users')

    return project;
}


export const updateFileTree = async ({ projectId, fileTree }) => {
    if (!projectId) {
        throw new Error("projectId is required")
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        throw new Error("Invalid projectId")
    }

    if (!fileTree) {
        throw new Error("fileTree is required")
    }

    const project = await projectModel.findOneAndUpdate({
        _id: projectId
    }, {
        fileTree
    }, {
        new: true
    })

    return project;
}