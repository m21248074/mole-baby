import {describe,expect,it} from 'vitest';
import {normalizeChatSettings} from '../electron/ram-chat-transport.mjs';

const settings=(apiUrl:string)=>normalizeChatSettings({apiUrl,model:'test-model',apiKey:'test-key'});

describe('区网聊天服务',()=>{
 it('accepts HTTP for .local hosts and still requires a key',()=>{
  const result=settings('http://MyServer.local:8317/v1');
  expect(result.apiUrl).toBe('http://myserver.local:8317/v1/chat/completions');
  expect(result.requiresKey).toBe(true);
 });

 it.each(['http://example.com/v1','http://local.example.com/v1','http://192.168.1.10:8317/v1'])('still rejects %s',url=>{
  expect(()=>settings(url)).toThrow('HTTPS');
 });
});
