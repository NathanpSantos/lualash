// Public booking reference, also displayed to authorized staff. Not an authentication token.
export const bookingProtocol = (id:string):string => id.slice(0,8).toUpperCase();
