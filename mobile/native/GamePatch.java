package com.aiustudio.blackout;

import android.app.Activity;
import android.content.SharedPreferences;
import android.util.Base64;
import com.getcapacitor.Bridge;
import org.json.JSONObject;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import javax.net.ssl.HttpsURLConnection;

final class GamePatch {
    private static final String API="https://api.github.com/repos/eifv013/AIU-BLACKOUT/contents/docs/index.html?ref=main";
    private static final int LIMIT=4*1024*1024;
    private final Activity activity;
    private final Bridge bridge;
    private final SharedPreferences prefs;
    private final File root;
    private String activeSha="";
    private boolean checking=false,bootChecking=false;
    GamePatch(Activity activity, Bridge bridge) {
        this.activity=activity; this.bridge=bridge;
        prefs=activity.getSharedPreferences("aiu_patch_v1",0);
        root=new File(activity.getFilesDir(),"game-patches");
    }
    void start() {
        new Thread(() -> {
            String good=prefs.getString("good","");
            String pending=prefs.getString("pending","");
            String failed=prefs.getString("failed","");
            if(!pending.isEmpty()){
                failed=pending;
                prefs.edit().putString("failed",failed).remove("pending").commit();
            }
            String chosen=good;
            try {
                JSONObject data=new JSONObject(new String(download(),StandardCharsets.UTF_8));
                String sha=data.getString("sha");
                if(!sha.matches("[0-9a-f]{40}")||!"base64".equals(data.getString("encoding")))throw new IOException("Invalid patch metadata");
                byte[] html=Base64.decode(data.getString("content"),Base64.DEFAULT);
                if(html.length==0||html.length>LIMIT||!sha.equals(blobHash(html)))throw new IOException("Patch integrity mismatch");
                String source=new String(html,StandardCharsets.UTF_8);
                if(!source.contains("AIU: BLACKOUT SURVIVORS")||!source.contains("window.aiuNativeBack")||!source.contains("bootCloud();requestAnimationFrame(frame);"))throw new IOException("Incompatible game bundle");
                if(!sha.equals(failed)){
                    File dir=new File(root,sha);
                    if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException("Cannot create patch directory");
                    File tmp=new File(dir,"index.tmp"),dest=new File(dir,"index.html");
                    try(FileOutputStream out=new FileOutputStream(tmp)){out.write(html);out.getFD().sync();}
                    if(!tmp.renameTo(dest))throw new IOException("Cannot commit patch");
                    chosen=sha;
                }
            }catch(Exception e){android.util.Log.w("AIU_PATCH","Using cached or bundled game",e);}
            final String selected=chosen;
            final File dir=new File(root,selected);
            activity.runOnUiThread(()->{
                if(activity.isFinishing()||activity.isDestroyed())return;
                if(!selected.isEmpty()&&new File(dir,"index.html").isFile()){
                    if(!selected.equals(good))prefs.edit().putString("pending",selected).commit();
                    activeSha=selected;
                    bridge.setServerBasePath(dir.getAbsolutePath());
                    if(!selected.equals(good)){bootChecking=true;verifyBoot(selected,0);}
                }else bridge.getWebView().loadUrl("https://localhost/game.html");
                scheduleCheck();
            });
        },"aiu-patch").start();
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
                    JSONObject data=new JSONObject(new String(download(),StandardCharsets.UTF_8));
                    String sha=data.getString("sha");
                    if(!sha.matches("[0-9a-f]{40}")||!"base64".equals(data.getString("encoding")))throw new IOException("Invalid patch metadata");
                    if(!sha.equals(current)&&!sha.equals(failed)){
                        byte[] html=Base64.decode(data.getString("content"),Base64.DEFAULT);
                        if(html.length==0||html.length>LIMIT||!sha.equals(blobHash(html)))throw new IOException("Patch integrity mismatch");
                        String source=new String(html,StandardCharsets.UTF_8);
                        if(!source.contains("AIU: BLACKOUT SURVIVORS")||!source.contains("window.aiuNativeBack")||!source.contains("bootCloud();requestAnimationFrame(frame);"))throw new IOException("Incompatible game bundle");
                        File dir=new File(root,sha);
                        if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException("Cannot create patch directory");
                        File tmp=new File(dir,"index.tmp");
                        try(FileOutputStream out=new FileOutputStream(tmp)){out.write(html);out.getFD().sync();}
                        if(!tmp.renameTo(new File(dir,"index.html")))throw new IOException("Cannot commit patch");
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
            bridge.getWebView().evaluateJavascript("typeof window.aiuNativeBack==='function' && document.readyState==='complete' && document.querySelector('#panel')!==null",value->{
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
    private static byte[] download()throws Exception{
        HttpsURLConnection c=(HttpsURLConnection)new URL(API).openConnection();
        c.setInstanceFollowRedirects(false);c.setConnectTimeout(5000);c.setReadTimeout(5000);
        c.setRequestProperty("Accept","application/vnd.github+json");
        c.setRequestProperty("User-Agent","AIU-Blackout-Android");
        try{
            if(c.getResponseCode()!=200)throw new IOException("HTTP "+c.getResponseCode());
            try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] b=new byte[8192];int n;while((n=in.read(b))!=-1){if(out.size()+n>LIMIT)throw new IOException("Patch too large");out.write(b,0,n);}return out.toByteArray();
            }
        }finally{c.disconnect();}
    }
    private static String blobHash(byte[] bytes)throws Exception{
        MessageDigest digest=MessageDigest.getInstance("SHA-1");
        digest.update(("blob "+bytes.length+"\0").getBytes(StandardCharsets.UTF_8));
        byte[] hash=digest.digest(bytes);StringBuilder s=new StringBuilder();for(byte b:hash)s.append(String.format(java.util.Locale.ROOT,"%02x",b&255));return s.toString();
    }
}
