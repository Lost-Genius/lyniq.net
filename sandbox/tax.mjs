// Simplified resident personal income tax. Inputs are annual TT dollars except gross cents.
// Monthly annualisation is withholding, not a full annual PAYE reconciliation.
export function annualIncomeTax(gross,{allowance=90000,incomeTax=25,upperTax=30,taxThreshold=1000000}={}){
  const taxable=Math.max(0,gross-allowance);
  return Math.min(taxable,taxThreshold)*incomeTax/100+Math.max(0,taxable-taxThreshold)*upperTax/100;
}
export function monthlyIncomeTax(grossCents,p){return Math.round(annualIncomeTax(grossCents/100*12,p)/12*100);}
