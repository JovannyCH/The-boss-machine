const checkMillionDollarIdea = (req, res, next) => {
    const {numWeeks, weeklyRevenue} = req.body;
    if (numWeeks * weeklyRevenue >=1000000){
        next(); // Pass control to the next middleware
    } else {
       res.status(400).send("You need to make at least $1 million...");
        // res.status(400).json({error: "You need to make at least $1 million in revenue per week"});
    }
};

// Leave this exports assignment so that the function can be used elsewhere
module.exports = checkMillionDollarIdea;
