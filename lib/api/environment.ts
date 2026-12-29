// A production-optimized preview is a separate, explicitly labelled build artifact.
export function usesDevelopmentServices(environment:string|undefined,mocks:string|undefined,channel:string|undefined){
 return mocks==='1'&&(environment!=='production'||channel==='preview');
}

// This opt-in uses a tab-local viewer with the public TMDB catalog. Never use it
// to authorize a server operation, select mock services or grant an entitlement.
export const testLoginEnabled = process.env.NEXT_PUBLIC_ENABLE_TEST_LOGIN === "1"
  && !process.env.NEXT_PUBLIC_API_URL && process.env.NEXT_PUBLIC_USE_MOCKS !== "1";
