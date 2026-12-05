package com.aiustudio.blackout;

import android.app.Activity;
import android.content.SharedPreferences;
import android.webkit.JavascriptInterface;
import com.getcapacitor.Bridge;
import org.json.JSONObject;
import org.json.JSONArray;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import javax.net.ssl.HttpsURLConnection;

final class GamePatch {
    private static final String REPO="https://api.github.com/repos/eifv013/AIU-BLACKOUT";
    private static final String API=REPO+"/contents/docs?ref=main";
    // 게임 한 판(index.html)의 크기 한도. 그림을 파일 안에 품고 있어 4MB를 넘겼고(2026-12-05, 4.8MB), 그때 판 확인이 실패했다. 여유 있게 24MB.
    private static final int LIMIT=24*1024*1024;
    // GitHub API는 로그인 없는 요청을 같은 인터넷 주소당 한 시간에 60번만 받아 준다(통신사 공용 주소에서는 쉽게 넘침).
    // API가 실패하면 횟수 한도가 없는 원본 파일 주소에서 직접 받아 판을 확인한다.
    private static final String RAW="https://raw.githubusercontent.com/eifv013/AIU-BLACKOUT/main/"
        +(API.contains("/contents/docs/test?")?"docs/test":"docs")+"/index.html";
    private static volatile byte[] prefetched=null;
    private static volatile String prefetchedSha="";
    private final Activity activity;
    private final Bridge bridge;
    private final SharedPreferences prefs;
    private final File root;
    private String activeSha="";
    private boolean checking=false,bootChecking=false;
    private boolean startupActive=false,startupFailed=false,startupFinished=false;
    private String startupStatus="최신 버전 확인 중",startupDetail="";
    private int startupPercent=-1;
    GamePatch(Activity activity, Bridge bridge) {
        this.activity=activity; this.bridge=bridge;
        prefs=activity.getSharedPreferences("aiu_patch_v1",0);
        root=new File(activity.getFilesDir(),"game-patches");
    }
    void start() {
        bridge.getWebView().addJavascriptInterface(new Object() {
            @JavascriptInterface public void ready(){activity.runOnUiThread(()->renderStartup());}
            @JavascriptInterface public void retry(){activity.runOnUiThread(()->{if(startupFailed)checkStartup();});}
            @JavascriptInterface public void offline(){activity.runOnUiThread(()->{
                if(startupFailed){
                    String good=prefs.getString("good","");
                    openGame(good,good);
                }
            });}
        },"AIUPatchBoot");
        bridge.getWebView().loadUrl("https://localhost/index.html");
        checkStartup();
    }
    private void renderStartup(){
        if(startupFinished||activity.isFinishing()||activity.isDestroyed())return;
        String version="";
        try{version="APK v"+activity.getPackageManager().getPackageInfo(activity.getPackageName(),0).versionName;}
        catch(android.content.pm.PackageManager.NameNotFoundException ignored){}
        bridge.getWebView().evaluateJavascript("window.aiuNativeLoading&&window.aiuNativeLoading("
            +JSONObject.quote(startupStatus)+","+startupPercent+","+JSONObject.quote(startupDetail)+","
            +startupFailed+","+JSONObject.quote(version)+")",null);
    }
    private void updateStartup(String status,int percent,String detail){
        startupStatus=status;startupPercent=percent;startupDetail=detail;
        renderStartup();
    }
    private void checkStartup() {
        if(startupActive||startupFinished)return;
        startupActive=true;startupFailed=false;
        updateStartup("최신 버전 확인 중",-1,"");
        new Thread(() -> {
            String good=prefs.getString("good","");
            String pending=prefs.getString("pending","");
            String failed=prefs.getString("failed","");
            if(!pending.isEmpty()){
                failed=pending;
                prefs.edit().putString("failed",failed).remove("pending").commit();
            }
            String chosen=good;
            boolean checkingVersion=true;
            try {
                JSONObject metadata=latestGame();
                String sha=metadata.getString("sha");
                checkingVersion=false;
                if(!sha.equals(failed)){
                    if(!new File(new File(root,sha),"index.html").isFile()){
                        install(metadata,(bytes,total)->activity.runOnUiThread(()->updateStartup(
                            bytes==total?"다운로드 완료 / 파일 확인 중":"업데이트 다운로드 중",
                            (int)(100L*bytes/total),(bytes/1024)+" / "+(total/1024)+" KB")));
                    }
                    chosen=sha;
                }
            }catch(Exception e){
                android.util.Log.w("AIU_PATCH","Startup patch check failed",e);
                String failure=checkingVersion?"최신 버전 확인에 실패했습니다.":"업데이트 다운로드 또는 검증에 실패했습니다.";
                activity.runOnUiThread(()->{
                    startupActive=false;startupFailed=true;
                    updateStartup(failure,-1,"");
                });
                return;
            }
            final String selected=chosen;
            activity.runOnUiThread(()->openGame(selected,good));
        },"aiu-patch").start();
    }
    private void openGame(String selected,String good){
        if(startupFinished||activity.isFinishing()||activity.isDestroyed())return;
        updateStartup("게임 시작 준비 중",-1,"");
        startupFinished=true;
        bridge.getWebView().removeJavascriptInterface("AIUPatchBoot");
        File dir=new File(root,selected);
        if(!selected.isEmpty()&&new File(dir,"index.html").isFile()){
            if(!selected.equals(good))prefs.edit().putString("pending",selected).commit();
            activeSha=selected;
            bridge.setServerBasePath(dir.getAbsolutePath());
            if(!selected.equals(good)){bootChecking=true;verifyBoot(selected,0);}
        }else bridge.getWebView().loadUrl("https://localhost/game.html");
        scheduleCheck();
    }
    private void scheduleCheck(){
        bridge.getWebView().postDelayed(()->{
            if(activity.isFinishing()||activity.isDestroyed())return;
            checkMenu();
            scheduleCheck();
        },60000);
    }
    private void checkMenu(){
        if(checking||bootChecking||!prefs.getString("pending","").isEmpty())return;
        bridge.getWebView().evaluateJavascript("typeof window.aiuCanUpdate==='function' && window.aiuCanUpdate()",value->{
            if(!"true".equals(value)||checking||bootChecking||activity.isFinishing()||activity.isDestroyed())return;
            checking=true;
            final String current=activeSha;
            final String failed=prefs.getString("failed","");
            new Thread(()->{
                String candidate="";
                try{
                    JSONObject metadata=latestGame();
                    String sha=metadata.getString("sha");
                    if(!sha.equals(current)&&!sha.equals(failed)){
                        if(!new File(new File(root,sha),"index.html").isFile())install(metadata,null);
                        candidate=sha;
                    }
                }catch(Exception e){android.util.Log.w("AIU_PATCH","Menu patch check failed",e);}
                final String sha=candidate;
                activity.runOnUiThread(()->{
                    if(activity.isFinishing()||activity.isDestroyed()||sha.isEmpty()){checking=false;return;}
                    bridge.getWebView().evaluateJavascript("(function(){if(typeof window.aiuCanUpdate==='function'&&window.aiuCanUpdate()){window.aiuPrepareUpdate();return true}return false})()",v->{
                        if("true".equals(v))awaitSafePatch(sha,0);else checking=false;
                    });
                });
            },"aiu-menu-patch").start();
        });
    }
    private void awaitSafePatch(String sha,int attempt){
        bridge.getWebView().postDelayed(()->{
            if(activity.isFinishing()||activity.isDestroyed()){checking=false;return;}
            bridge.getWebView().evaluateJavascript("window.aiuPatchState||'idle'",v->{
                if("\"ready\"".equals(v)){
                    prefs.edit().putString("pending",sha).commit();
                    activeSha=sha;checking=false;bootChecking=true;
                    bridge.setServerBasePath(new File(root,sha).getAbsolutePath());
                    verifyBoot(sha,0);
                }else if("\"saving\"".equals(v)&&attempt<29)awaitSafePatch(sha,attempt+1);
                else {checking=false;bridge.getWebView().evaluateJavascript("window.aiuCancelUpdate&&window.aiuCancelUpdate()",null);}
            });
        },1000);
    }
    private void verifyBoot(String sha,int attempt){
        bridge.getWebView().postDelayed(()->{
            if(activity.isFinishing()||activity.isDestroyed())return;
            bridge.getWebView().evaluateJavascript("window.aiuPatchBootOK===true && document.readyState==='complete' && document.querySelector('#panel')!==null",value->{
                if("true".equals(value)){
                    prefs.edit().putString("good",sha).remove("pending").remove("failed").commit();bootChecking=false;
                }else if(attempt<19)verifyBoot(sha,attempt+1);
                else {
                    prefs.edit().putString("failed",sha).remove("pending").commit();bootChecking=false;
                    String good=prefs.getString("good","");
                    File fallback=new File(root,good);
                    if(!good.isEmpty()&&new File(fallback,"index.html").isFile()){activeSha=good;bridge.setServerBasePath(fallback.getAbsolutePath());}
                    else {bridge.setServerAssetPath("public");bridge.getWebView().loadUrl("https://localhost/game.html");}
                }
            });
        },1000);
    }
    private static JSONObject latestGame()throws Exception{
        Exception last=null;
        for(int attempt=0;attempt<2;attempt++){
            try{return latestGameApi();}
            catch(Exception e){last=e;android.util.Log.w("AIU_PATCH","Version API failed (attempt "+(attempt+1)+")",e);}
            try{Thread.sleep(700);}catch(InterruptedException ignored){}
        }
        for(int attempt=0;attempt<2;attempt++){
            try{
                byte[] html=download(RAW,"*/*",0,null);
                if(html.length<1)throw new IOException("Empty game bundle");
                String sha=blobHash(html);
                prefetched=html;prefetchedSha=sha;
                JSONObject entry=new JSONObject();
                entry.put("name","index.html");entry.put("type","file");entry.put("sha",sha);entry.put("size",html.length);
                return entry;
            }catch(Exception e){last=e;android.util.Log.w("AIU_PATCH","Raw fallback failed (attempt "+(attempt+1)+")",e);}
            try{Thread.sleep(700);}catch(InterruptedException ignored){}
        }
        throw last!=null?last:new IOException("Version check failed");
    }
    private static JSONObject latestGameApi()throws Exception{
        JSONArray entries=new JSONArray(new String(download(API,"application/vnd.github+json",0,null),StandardCharsets.UTF_8));
        for(int i=0;i<entries.length();i++){
            JSONObject entry=entries.getJSONObject(i);
            if(!"index.html".equals(entry.optString("name")))continue;
            int size=entry.getInt("size");
            if(!entry.getString("sha").matches("[0-9a-f]{40}")||size<1||size>LIMIT
                ||!"file".equals(entry.optString("type")))throw new IOException("Invalid patch metadata");
            return entry;
        }
        throw new IOException("Game bundle not found");
    }
    private void install(JSONObject metadata,Progress progress)throws Exception{
        String sha=metadata.getString("sha");
        int size=metadata.getInt("size");
        byte[] html=null;
        if(sha.equals(prefetchedSha)&&prefetched!=null){html=prefetched;if(progress!=null)progress.update(size,size);}
        if(html==null){
            try{html=download(REPO+"/git/blobs/"+sha,"application/vnd.github.raw+json",size,progress);}
            catch(Exception e){
                android.util.Log.w("AIU_PATCH","Blob download failed, trying raw file",e);
                html=download(RAW,"*/*",size,progress);
            }
        }
        prefetched=null;prefetchedSha="";
        if(html.length!=size||!sha.equals(blobHash(html)))throw new IOException("Patch integrity mismatch");
        String source=new String(html,StandardCharsets.UTF_8);
        if(!source.contains("AIU: BLACKOUT SURVIVORS")||!source.contains("window.aiuNativeBack")||!source.contains("bootCloud();requestAnimationFrame(frame);"))throw new IOException("Incompatible game bundle");
        File dir=new File(root,sha);
        if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException("Cannot create patch directory");
        File tmp=new File(dir,"index.tmp");
        try(FileOutputStream out=new FileOutputStream(tmp)){out.write(html);out.getFD().sync();}
        if(!tmp.renameTo(new File(dir,"index.html")))throw new IOException("Cannot commit patch");
    }
    private interface Progress {void update(int bytes,int total);}
    private static byte[] download(String url,String accept,int size,Progress progress)throws Exception{
        HttpsURLConnection c=(HttpsURLConnection)new URL(url).openConnection();
        c.setInstanceFollowRedirects(false);c.setConnectTimeout(8000);c.setReadTimeout(8000);
        c.setRequestProperty("Accept",accept);
        c.setRequestProperty("User-Agent","AIU-Blackout-Android");
        try{
            if(c.getResponseCode()!=200)throw new IOException("HTTP "+c.getResponseCode());
            try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                if(progress!=null)progress.update(0,size);
                byte[] b=new byte[8192];int n,lastPercent=0;
                while((n=in.read(b))!=-1){
                    if(out.size()+n>(size>0?size:LIMIT))throw new IOException("Patch too large");
                    out.write(b,0,n);
                    if(progress!=null){
                        int percent=(int)(100L*out.size()/size);
                        if(percent!=lastPercent){lastPercent=percent;progress.update(out.size(),size);}
                    }
                }
                return out.toByteArray();
            }
        }finally{c.disconnect();}
    }
    private static String blobHash(byte[] bytes)throws Exception{
        MessageDigest digest=MessageDigest.getInstance("SHA-1");
        digest.update(("blob "+bytes.length+"\0").getBytes(StandardCharsets.UTF_8));
        byte[] hash=digest.digest(bytes);StringBuilder s=new StringBuilder();for(byte b:hash)s.append(String.format(java.util.Locale.ROOT,"%02x",b&255));return s.toString();
    }
}
