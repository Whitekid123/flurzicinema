import {testLoginEnabled} from "./environment";
import type {ViewerProfile} from '@/types/streaming';
import type {StoryLensService} from '@/lib/storylens';
import {mockMode,streamingServices} from './client';
import {createRoomPreview} from './mocks/room-preview';
import {createStoryMatchPreview} from './mocks/storymatch-preview';
import {unavailableRoomService} from './room-service';
import {unavailableStoryMatchService} from './storymatch-service';
import {unavailableStoryLensService} from './storylens-service';
import {createMatchService,createRoomService} from './experience-http';
import {transport} from './http';

const enabled = !mockMode && Boolean(process.env.NEXT_PUBLIC_API_URL);
const rooms = process.env.NEXT_PUBLIC_FLURZI_ROOMS_URL;
const events = process.env.NEXT_PUBLIC_FLURZI_ROOM_EVENTS_URL;
const match = process.env.NEXT_PUBLIC_FLURZI_MATCH_URL;
const lens = process.env.NEXT_PUBLIC_FLURZI_LENS_URL;

export function roomServiceForViewer(profile:ViewerProfile,sessionId:string,isDevelopmentSession:boolean){
 if(testLoginEnabled || (mockMode && isDevelopmentSession)) return createRoomPreview(streamingServices.auth,streamingServices.profiles,streamingServices.catalog,profile,sessionId);
 return enabled && !isDevelopmentSession && rooms && events ? createRoomService(rooms,events,profile.id) : unavailableRoomService;
}
export function storyMatchServiceForViewer(profile:ViewerProfile,sessionId:string,isDevelopmentSession:boolean){
 if(testLoginEnabled || (mockMode && isDevelopmentSession)) return createStoryMatchPreview(streamingServices.auth,streamingServices.profiles,streamingServices.catalog,profile,sessionId);
 return enabled && !isDevelopmentSession && match ? createMatchService(match,profile.id) : unavailableStoryMatchService;
}
export const storyLensService: StoryLensService = enabled && lens ? {
  getContext:({signal,...identity})=>transport(lens)("",{query:identity,signal}),
} : unavailableStoryLensService;
export function storyLensServiceForViewer(){return storyLensService;}
