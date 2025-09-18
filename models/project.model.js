import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
    name:{
        type:String , 
        lowercase:true,
        required:true,
        unique:true,
        trim:[true , 'Project name cannot have leading or trailing spaces'],
    }
    ,
    users:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:'user'
        }
    ],
    fileTree:{
        type:Object,
        default:{}
    }
})

const Project = mongoose.model('Project',projectSchema);

export default Project;