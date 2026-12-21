import type {ServiceRegistry} from "./api/services";
import type {Series} from "../types/streaming";
import {uniqueTitles} from "./browse-home";
export function selectedSeason(series:Series,id:string|null){return series.seasons.find(s=>s.id===id)||series.seasons[0]||null;}
export async function loadTitleDetails(services:ServiceRegistry,id:string,profileId?:string){
 const title=await services.catalog.getTitle(id);
 if(!title)return null;
 const [related,entitlement,progress]=await Promise.allSettled([
  services.catalog.listRecommendations(title.id,profileId),
  services.subscriptions.getEntitlement(),
  profileId?services.catalog.getContinueWatching(profileId):Promise.resolve([]),
 ]);
 return {
  title,
  related:related.status==="fulfilled"?uniqueTitles(related.value).filter(t=>t.id!==title.id):[],
  entitlement:entitlement.status==="fulfilled"?entitlement.value:null,
  progress:progress.status==="fulfilled"?progress.value.filter(item=>item.profileId===profileId&&item.titleId===title.id&&!item.completed&&item.positionSeconds>0):[],
  issues:[
   ...(related.status==="rejected"?["related titles"]:[]),
   ...(entitlement.status==="rejected"?["account viewing access"]:[]),
   ...(progress.status==="rejected"?["viewing progress"]:[]),
  ],
 };
}
