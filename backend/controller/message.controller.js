const Message=require('../models/message.model');

exports.sendMessage=async(req,res)=>{
    try {
        let { conversationId,text}=req.body

        if (!conversationId || !text || !text.trim()) {
            return res.status(400).json({ message: "Conversation and text are required" });
        }

        const newMessage=new Message({conversationId,sender:req.user.id,text: text.trim()});

        await newMessage.save()

        let populatedMessage = await Message.findById(newMessage._id)
            .populate({
                path: "conversationId",
                populate: {
                    path: "members",
                    select: "name email avatar"
                }
            });

        res.status(200).json(populatedMessage)
        
    } catch (error) {
        res.status(500).json({message:"Internal server error!"});
    }
}

exports.getMessage = async (req, res) => {
    try {
        let {id}=req.params;

        let message = await Message.find({ conversationId: id }).populate({
            path: "conversationId",
            populate: {
                path: "members",
                select: "name email avatar"
            }
        });


        res.status(200).json(message)

    } catch (error) {
        res.status(500).json({ message: "Internal server error!" });
    }
}