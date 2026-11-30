import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Auth0Provider, useAuth0 } from '@auth0/auth0-react';
import { appEnv } from '@/config/env';
import { setApiAccessToken } from '@/lib/api';

interface AtlasAuth {
  isAuthenticated:boolean;
  isLoading:boolean;
  name:string;
  login:()=>void;
  register:()=>void;
  logout:()=>void;
  getAccessToken:()=>Promise<string|undefined>;
  isConfigured:boolean;
}

const AuthContext=createContext<AtlasAuth|null>(null);

function ConfiguredAuth({children}:{children:ReactNode}) {
  const auth=useAuth0();
  useEffect(() => {
    if (!auth.isAuthenticated) {
      setApiAccessToken(undefined);
      return;
    }
    void auth.getAccessTokenSilently().then(setApiAccessToken).catch(() => setApiAccessToken(undefined));
  }, [auth.isAuthenticated, auth]);
  const value:AtlasAuth={
    isAuthenticated:auth.isAuthenticated,
    isLoading:auth.isLoading,
    name:auth.user?.name ?? auth.user?.email ?? '',
    login:()=>void auth.loginWithRedirect(),
    register:()=>void auth.loginWithRedirect({authorizationParams:{screen_hint:'signup'}}),
    logout:()=>void auth.logout({logoutParams:{returnTo:window.location.origin}}),
    getAccessToken:()=>auth.getAccessTokenSilently(),
    isConfigured:true,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function DemoAuth({children}:{children:ReactNode}) {
  const [demoUser,setDemoUser]=useState<{name:string}|null>(()=>{try{return JSON.parse(localStorage.getItem('atlasai-demo-user')??'null')}catch{return null}});
  const value:AtlasAuth={
    isAuthenticated:Boolean(demoUser),
    isLoading:false,
    name:demoUser?.name ?? '',
    login:()=>{window.location.href='/login'},
    register:()=>{window.location.href='/register'},
    logout:()=>{localStorage.removeItem('atlasai-demo-user');setDemoUser(null);window.location.href='/';},
    getAccessToken:async()=>undefined,
    isConfigured:false,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function AtlasAuthProvider({children}:{children:ReactNode}) {
  const {domain,clientId,audience}=appEnv.auth;
  if (!domain || !clientId) return <DemoAuth>{children}</DemoAuth>;
  return <Auth0Provider domain={domain} clientId={clientId} authorizationParams={{redirect_uri:window.location.origin,audience:audience||undefined}} cacheLocation="localstorage"><ConfiguredAuth>{children}</ConfiguredAuth></Auth0Provider>;
}

export function ConfiguredAuthBridge({children}:{children:ReactNode}) {
  return <ConfiguredAuth>{children}</ConfiguredAuth>;
}

export function useAtlasAuth() {
  const value=useContext(AuthContext);
  if (!value) throw new Error("useAtlasAuth must be used inside AtlasAuthProvider.");
  return value;
}
