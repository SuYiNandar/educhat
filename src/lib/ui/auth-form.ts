/** Presentation validation mirrors existing required/email/minLength controls.
 * Email syntax is delegated to the browser, not a new server/password policy. */
export function authFieldErrors({email,password,fullName='',emailTypeMismatch=false,registration=false}:{email:string;password:string;fullName?:string;emailTypeMismatch?:boolean;registration?:boolean}){
 return {fullName:registration&&!fullName.trim()?'Enter your full name.':'',email:!email?'Enter your email.':emailTypeMismatch?'Enter a valid email address.':'',password:!password?'Enter your password.':registration&&password.length<6?'Use at least 6 characters.':''}
}
