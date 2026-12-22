// Classes Tailwind partagées
export const card =
    'rounded-[1.25rem] border border-border bg-surface p-[clamp(1.25rem,4vw,2rem)] shadow-[0_1rem_2.5rem_rgb(19_17_12/7%)]';
export const title = 'm-0 font-sans text-[1.7rem] font-normal';
export const subtitle = 'mt-1 mb-6 text-text-muted';
export const choiceGrid = 'mt-5 grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-3';
export const formClass = 'grid gap-3';
export const label = 'text-[0.92rem] font-bold';
export const input =
    'min-h-[2.8rem] w-full rounded-[0.55rem] border border-border bg-white px-[0.8rem] py-[0.65rem] text-text [font:inherit] aria-invalid:border-error focus:border-accent focus:outline-3 focus:outline-accent/20';
export const fieldsetClass = 'mx-0 my-3 grid gap-[0.65rem] rounded-xl border border-border p-4';
export const legend = 'px-[0.4rem] text-[0.92rem] font-bold text-primary';
export const stepControls = 'mt-4 flex justify-between gap-3';
const button =
    'mt-2 min-h-[2.9rem] cursor-pointer rounded-[0.6rem] px-4 py-[0.7rem] font-bold transition-[background-color,translate] duration-150 ease-[ease] hover:-translate-y-px focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent';
export const buttonPrimary = `${button} border-0 bg-primary text-white hover:bg-primary-hover`;
export const buttonSecondary = `${button} border border-primary bg-transparent text-primary hover:bg-primary/8`;
export const backButton =
    'mb-4 cursor-pointer border-0 bg-transparent p-0 font-bold text-primary hover:underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent';
