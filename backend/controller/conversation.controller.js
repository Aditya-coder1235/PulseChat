const Conversation=require('../models/conversation.model');

exports.startConversation=async(req,res)=>{
    try {
        let {id}=req.params;

        if (id === req.user.id) {
            return res.status(400).json({ message: "You cannot chat with yourself" });
        }

        let existingCoversation=await Conversation.findOne({
            members:{$all:[id,req.user.id]}
        });

        if(existingCoversation){
            return res.status(200).json(existingCoversation);
        }

        let newConversation=new Conversation({
            members:[id,req.user.id]
        });

        await newConversation.save()

        res.status(201).json(newConversation)
        
    } catch (error) {
        res.status(500).json({message:"Internal server error"});
    }
}