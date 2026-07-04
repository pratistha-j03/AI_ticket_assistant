import { inngest, NonRetriableError } from "inngest";
import { User } from "../../models/user.js";

export const onUSerSignup = inngest.createFunction(
    { id: "on-user-signup", retries: 2 },
    { event: "user/signup" },
    async({event, step}) => {
        try{
            const {email} = event.data
            const user = await step.run("get-user-email", async() => {
                const userObject = User.findOne({email});
                if(!userObject){
                    throw new NonRetriableError("User no longer exists in our database")
                }
                return userObject;
            })

            await step.run("send-welcome-email", async() => {
                const subject = `Welcome to our platform!`
                const message = `Hello ${user.email}, 
                \n \n
                Welcome to our platform. We're glad to have you!`

                await sendMail(user.email, subject, message);
            })

            return {success: true}
        }
        catch(error){
            console.error("Error in onUserSignup function:", error);
            return {success: false};
        }
    }
)