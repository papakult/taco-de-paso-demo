// Remove the current guest's order state only. A late sign-out for a previous
// session must not clear a newer guest's basket or the owner's workspace.
window.ftsGuestSignOut=function(expected){
 const key='fts3:naproboo-token';
 if(!expected||sessionStorage.getItem(key)!==expected)return false;
 for(const k of Object.keys(sessionStorage)){
  if(/^fts3:(active-cart$|taco-cart:|v3-note:|pending:)/.test(k))sessionStorage.removeItem(k);
 }
 sessionStorage.removeItem(key);
 return true;
};
