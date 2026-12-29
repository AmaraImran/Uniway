const {check, validationResult}=require('express-validator')
exports.studentValidation=[
    check('fullName').
    not().
    isEmpty().
    withMessage("Cannot be empty").
    isLength({min:3}).withMessage("invalid name"),

    check('email').normalizeEmail().isEmail().withMessage('invalid email').custom((value)=>{
        if 

        (!value.endsWith('@mnsuam.edu.pk')){
            throw new Error("Only mnsuam.edu.pk emails are allowed");
        }
        return true
    }
    ),
    check('password').
    trim().
    notEmpty().
    withMessage("Cannot be empty").
    isLength({min:8}).
    withMessage("Should be atleast 8 Charecters"),
    check('confirmpassword').trim().notEmpty().withMessage("Should not be empty").custom((value,{req})=>{
        if(value!==req.body.password){
            throw new Error ("Password Does not Match");
            
        }
        return true
    })
]
exports.validationresult=(req,res,next)=>{
 const result=validationResult(req).array()
 if (!result.length) {
    return next()}
    const error=result[0].msg
 res.json({success:'false',message:error})

}