package kr.co.leewoojoodental.chart;

import android.app.Activity;
import android.app.AlertDialog;
import android.print.PrintManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.provider.DocumentsContract;
import android.util.Base64;
import android.view.View;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

public class MainActivity extends Activity {
    private static final int REQUEST_PATIENT_ROOT = 4101;
    private static final String PREFS = "clinic_prefs";
    private static final String KEY_ROOT_URI = "patient_root_uri";
    private static final String APP_EXTENSION = ".lwjchart";
    private static final String APP_MIME = "application/vnd.leewoojoodental.chart";
    private WebView webView;
    private Uri selectedTreeUri;

    @Override protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.rgb(8,127,134));
        selectedTreeUri = loadTreeUri();

        webView = new WebView(this);
        setContentView(webView);
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(true);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setSupportMultipleWindows(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setFocusable(true);
        webView.setFocusableInTouchMode(true);
        webView.addJavascriptInterface(new ClinicBridge(), "ClinicAndroid");
        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onJsAlert(WebView view, String url, String message, JsResult result){
                new AlertDialog.Builder(MainActivity.this).setMessage(message).setPositiveButton("확인",(d,w)->result.confirm()).setOnCancelListener(d->result.cancel()).show();
                return true;
            }
        });
        loadFromIntentOrDefault(getIntent());

        if(selectedTreeUri==null){
            webView.postDelayed(this::showFirstFolderDialog, 900);
        }
    }

    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);
        setIntent(intent);
        loadFromIntentOrDefault(intent);
    }

    private byte[] readAll(InputStream in) throws Exception {
        try(InputStream input=in;java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream()){
            byte[] buffer=new byte[32768];
            int n;
            while((n=input.read(buffer))>0)out.write(buffer,0,n);
            return out.toByteArray();
        }
    }

    private String readAssetText(String name) throws Exception {
        return new String(readAll(getAssets().open(name)),StandardCharsets.UTF_8);
    }

    private String readUriText(Uri uri) throws Exception {
        InputStream in=getContentResolver().openInputStream(uri);
        if(in==null)throw new Exception("차트 파일을 열 수 없습니다.");
        return new String(readAll(in),StandardCharsets.UTF_8);
    }

    private String prepareClinicHtml(String source) throws Exception {
        String html=source==null?"":source;
        String patch=readAssetText("clinic_patch.js");
        String patchV2=readAssetText("clinic_patch_v2.js");
        html=html.replaceFirst("(?is)<script\\s+id=[\"']clinicPatchRuntime[\"'][^>]*>.*?</script>\\s*","");
        html=html.replaceFirst("(?is)<script\\s+id=[\"']clinicPatchV2Runtime[\"'][^>]*>.*?</script>\\s*","");
        String marker="<script id=\"integratedState\"";
        int index=html.indexOf(marker);
        String inline="<script id=\"clinicPatchRuntime\">"+patch+"</script>\n"
                +"<script id=\"clinicPatchV2Runtime\">"+patchV2+"</script>\n";
        if(index>=0)return html.substring(0,index)+inline+html.substring(index);
        int headEnd=html.toLowerCase().indexOf("</head>");
        if(headEnd>=0)return html.substring(0,headEnd)+inline+html.substring(headEnd);
        throw new Exception("지원하지 않는 차트 파일입니다.");
    }

    private void loadClinicHtml(String html){
        try{
            webView.loadDataWithBaseURL("file:///android_asset/",prepareClinicHtml(html),"text/html","UTF-8",null);
        }catch(Exception e){
            Toast.makeText(this,"차트를 열지 못했습니다: "+e.getMessage(),Toast.LENGTH_LONG).show();
            loadClinicApp();
        }
    }

    private void loadClinicApp(){
        try{
            loadClinicHtml(readAssetText("clinic_app.html"));
        }catch(Exception e){
            Toast.makeText(this,"앱 화면을 열지 못했습니다: "+e.getMessage(),Toast.LENGTH_LONG).show();
            webView.loadUrl("file:///android_asset/clinic_app.html");
        }
    }

    private void loadFromIntentOrDefault(Intent intent){
        Uri uri=intent==null?null:intent.getData();
        if(uri!=null && Intent.ACTION_VIEW.equals(intent.getAction())){
            try{
                loadClinicHtml(readUriText(uri));
                Toast.makeText(this,"앱 전용 차트를 열었습니다.",Toast.LENGTH_SHORT).show();
                return;
            }catch(Exception e){
                Toast.makeText(this,"차트 파일 열기 실패: "+e.getMessage(),Toast.LENGTH_LONG).show();
            }
        }
        loadClinicApp();
    }

    private void showFirstFolderDialog(){
        if(isFinishing() || selectedTreeUri!=null) return;
        new AlertDialog.Builder(this)
                .setTitle("환자 폴더 설정")
                .setMessage("환자 자료를 저장할 위치를 한 번 선택해 주세요. 보통 ‘내부 저장공간 > Download’를 선택하면 그 안에 ‘환자’ 폴더가 자동으로 만들어집니다.")
                .setPositiveButton("폴더 선택", (d,w)->openFolderPicker())
                .setNegativeButton("나중에", null)
                .show();
    }

    private void openFolderPicker(){
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION | Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
        startActivityForResult(intent, REQUEST_PATIENT_ROOT);
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data){
        super.onActivityResult(requestCode,resultCode,data);
        if(requestCode==REQUEST_PATIENT_ROOT && resultCode==RESULT_OK && data!=null && data.getData()!=null){
            Uri uri=data.getData();
            int flags=data.getFlags() & (Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            try{getContentResolver().takePersistableUriPermission(uri,flags);}catch(Exception ignored){}
            selectedTreeUri=uri;
            getSharedPreferences(PREFS,MODE_PRIVATE).edit().putString(KEY_ROOT_URI,uri.toString()).apply();
            try{ensurePatientRoot();Toast.makeText(this,"환자 폴더 설정 완료",Toast.LENGTH_SHORT).show();}
            catch(Exception e){Toast.makeText(this,"폴더 설정 실패: "+e.getMessage(),Toast.LENGTH_LONG).show();}
            webView.evaluateJavascript("window.__clinicFolderSelected&&window.__clinicFolderSelected()",null);
        }
    }

    private Uri loadTreeUri(){
        String value=getSharedPreferences(PREFS,MODE_PRIVATE).getString(KEY_ROOT_URI,"");
        if(value.isEmpty())return null;
        try{return Uri.parse(value);}catch(Exception e){return null;}
    }

    private Uri treeRootDocument() throws Exception {
        if(selectedTreeUri==null) throw new IllegalStateException("환자 폴더를 먼저 설정해 주세요.");
        return DocumentsContract.buildDocumentUriUsingTree(selectedTreeUri, DocumentsContract.getTreeDocumentId(selectedTreeUri));
    }

    private String getDisplayName(Uri docUri){
        try(Cursor c=getContentResolver().query(docUri,new String[]{DocumentsContract.Document.COLUMN_DISPLAY_NAME},null,null,null)){
            if(c!=null&&c.moveToFirst())return c.getString(0);
        }catch(Exception ignored){}
        return "";
    }

    private Uri findChild(Uri parent,String name){
        Uri children=DocumentsContract.buildChildDocumentsUriUsingTree(selectedTreeUri,DocumentsContract.getDocumentId(parent));
        try(Cursor c=getContentResolver().query(children,new String[]{DocumentsContract.Document.COLUMN_DOCUMENT_ID,DocumentsContract.Document.COLUMN_DISPLAY_NAME},null,null,null)){
            if(c!=null)while(c.moveToNext())if(name.equals(c.getString(1)))return DocumentsContract.buildDocumentUriUsingTree(selectedTreeUri,c.getString(0));
        }catch(Exception ignored){}
        return null;
    }

    private Set<String> childNames(Uri parent){
        Set<String> names=new HashSet<>();
        Uri children=DocumentsContract.buildChildDocumentsUriUsingTree(selectedTreeUri,DocumentsContract.getDocumentId(parent));
        try(Cursor c=getContentResolver().query(children,new String[]{DocumentsContract.Document.COLUMN_DISPLAY_NAME},null,null,null)){
            if(c!=null)while(c.moveToNext())names.add(c.getString(0));
        }catch(Exception ignored){}
        return names;
    }

    private Uri ensureDir(Uri parent,String name) throws Exception {
        Uri found=findChild(parent,name); if(found!=null)return found;
        Uri made=DocumentsContract.createDocument(getContentResolver(),parent,DocumentsContract.Document.MIME_TYPE_DIR,name);
        if(made==null)throw new Exception("폴더 생성 실패: "+name);
        return made;
    }

    private Uri ensurePatientRoot() throws Exception {
        Uri root=treeRootDocument();
        if("환자".equals(getDisplayName(root)))return root;
        return ensureDir(root,"환자");
    }

    private String safe(String s,String fallback){
        String v=s==null?"":s.trim().replaceAll("[\\\\/:*?\"<>|]","_").replaceAll("\\s+"," ");
        return v.isEmpty()?fallback:v;
    }

    private String[] inferIdentity(String fileName,String patientName,String chartNo){
        String name=safe(patientName,""); String chart=safe(chartNo,"");
        if(chart.isEmpty()){
            Matcher m=Pattern.compile("(?:^|_)(\\d{6}(?:-\\d+)?)(?:_|\\.|$)").matcher(fileName);
            if(m.find())chart=m.group(1);
        }
        if(name.isEmpty()&&!chart.isEmpty()){
            int idx=fileName.indexOf("_"+chart); if(idx>0)name=fileName.substring(0,idx);
        }
        return new String[]{safe(name,"환자"),safe(chart,"차트번호")};
    }

    private String uniqueName(Uri dir,String desired){
        desired=safe(desired,"파일"); Set<String> used=childNames(dir); if(!used.contains(desired))return desired;
        int dot=desired.lastIndexOf('.'); String stem=dot>0?desired.substring(0,dot):desired; String ext=dot>0?desired.substring(dot):"";
        for(int i=2;i<10000;i++){String n=stem+"_"+i+ext;if(!used.contains(n))return n;}
        return stem+"_"+System.currentTimeMillis()+ext;
    }

    private void writeBytes(Uri dir,String fileName,String mime,byte[] bytes) throws Exception {
        String target=uniqueName(dir,fileName);
        Uri uri=DocumentsContract.createDocument(getContentResolver(),dir,mime==null||mime.isEmpty()?"application/octet-stream":mime,target);
        if(uri==null)throw new Exception("파일 생성 실패: "+target);
        try(OutputStream out=getContentResolver().openOutputStream(uri,"w")){if(out==null)throw new Exception("파일 열기 실패");out.write(bytes);out.flush();}
    }

    private void writeBytesReplacing(Uri dir,String fileName,String mime,byte[] bytes) throws Exception {
        String target=safe(fileName,"환자차트"+APP_EXTENSION);
        Uri uri=findChild(dir,target);
        if(uri==null){
            uri=DocumentsContract.createDocument(getContentResolver(),dir,mime==null||mime.isEmpty()?APP_MIME:mime,target);
            if(uri==null)throw new Exception("파일 생성 실패: "+target);
        }
        try(OutputStream out=getContentResolver().openOutputStream(uri,"rwt")){
            if(out==null)throw new Exception("파일 열기 실패");
            out.write(bytes);out.flush();
            return;
        }catch(Exception first){
            try{DocumentsContract.deleteDocument(getContentResolver(),uri);}catch(Exception ignored){}
            Uri recreated=DocumentsContract.createDocument(getContentResolver(),dir,mime==null||mime.isEmpty()?APP_MIME:mime,target);
            if(recreated==null)throw first;
            try(OutputStream out=getContentResolver().openOutputStream(recreated,"w")){
                if(out==null)throw new Exception("파일 열기 실패");
                out.write(bytes);out.flush();
            }
        }
    }

    private JSONObject savePatientRecordInternal(String base64,String fileName,String mime,String patientName,String chartNo){
        JSONObject obj=new JSONObject();
        try{
            if(selectedTreeUri==null){obj.put("ok",false);obj.put("needsFolder",true);obj.put("message","환자 폴더를 먼저 설정해 주세요.");return obj;}
            byte[] data=Base64.decode(base64,Base64.DEFAULT);
            String[] id=inferIdentity(fileName,patientName,chartNo);
            Uri patientRoot=ensurePatientRoot();
            Uri patientDir=ensureDir(patientRoot,id[0]+"_"+id[1]);
            String target=id[0]+"_"+id[1]+APP_EXTENSION;
            writeBytesReplacing(patientDir,target,APP_MIME,data);
            obj.put("ok",true);
            obj.put("message",id[0]+"_"+id[1]+" 앱 전용 차트를 자동 저장했습니다.");
        }catch(Exception e){try{obj.put("ok",false);obj.put("message",e.getMessage()==null?"저장 실패":e.getMessage());}catch(Exception ignored){}}
        return obj;
    }

    private JSONObject savePatientFileInternal(String base64,String fileName,String mime,String patientName,String chartNo){
        JSONObject obj=new JSONObject();
        try{
            if(selectedTreeUri==null){obj.put("ok",false);obj.put("needsFolder",true);obj.put("message","환자 폴더를 먼저 설정해 주세요.");return obj;}
            byte[] data=Base64.decode(base64,Base64.DEFAULT);
            String[] id=inferIdentity(fileName,patientName,chartNo);
            Uri patientRoot=ensurePatientRoot(); Uri patientDir=ensureDir(patientRoot,id[0]+"_"+id[1]);
            if(fileName.toLowerCase().endsWith(".zip") || "application/zip".equals(mime)){
                int count=0;
                try(ZipInputStream zin=new ZipInputStream(new ByteArrayInputStream(data))){
                    ZipEntry e; byte[] buffer=new byte[32768];
                    while((e=zin.getNextEntry())!=null){
                        if(e.isDirectory())continue;
                        String entry=e.getName().replace('\\','/'); String base=entry.substring(entry.lastIndexOf('/')+1);
                        if(base.isEmpty())continue;
                        java.io.ByteArrayOutputStream bout=new java.io.ByteArrayOutputStream(); int n; while((n=zin.read(buffer))>0)bout.write(buffer,0,n);
                        if(base.toLowerCase().endsWith(".html")){
                            writeBytesReplacing(patientDir,id[0]+"_"+id[1]+APP_EXTENSION,APP_MIME,bout.toByteArray());
                        }else{
                            String emime=base.toLowerCase().endsWith(".pdf")?"application/pdf":"application/octet-stream";
                            writeBytes(patientDir,base,emime,bout.toByteArray());
                        }
                        count++;
                    }
                }
                obj.put("ok",true);obj.put("message",id[0]+"_"+id[1]+" 폴더에 앱 전용 차트와 PDF를 저장했습니다.");
            }else{
                writeBytes(patientDir,fileName,mime,data);
                obj.put("ok",true);obj.put("message",id[0]+"_"+id[1]+" 폴더에 저장했습니다.");
            }
        }catch(Exception e){try{obj.put("ok",false);obj.put("message",e.getMessage()==null?"저장 실패":e.getMessage());}catch(Exception ignored){}}
        return obj;
    }

    public class ClinicBridge {
        @JavascriptInterface public void choosePatientFolder(){runOnUiThread(()->openFolderPicker());}
        @JavascriptInterface public String getStorageLabel(){
            if(selectedTreeUri==null)return "환자 폴더 설정";
            try{return "환자 폴더: 설정됨";}catch(Exception e){return "환자 폴더 설정";}
        }
        @JavascriptInterface public String savePatientFile(String base64,String fileName,String mime,String patientName,String chartNo){
            return savePatientFileInternal(base64,fileName,mime,patientName,chartNo).toString();
        }
        @JavascriptInterface public String savePatientRecord(String base64,String fileName,String mime,String patientName,String chartNo){
            return savePatientRecordInternal(base64,fileName,mime,patientName,chartNo).toString();
        }
        @JavascriptInterface public void showToast(String message){runOnUiThread(()->Toast.makeText(MainActivity.this,message,Toast.LENGTH_SHORT).show());}
        @JavascriptInterface public void showSoftKeyboard(){
            runOnUiThread(()->{
                if(webView==null)return;
                webView.requestFocus();
                webView.postDelayed(()->{
                    InputMethodManager imm=(InputMethodManager)getSystemService(Context.INPUT_METHOD_SERVICE);
                    if(imm!=null)imm.showSoftInput(webView,InputMethodManager.SHOW_IMPLICIT);
                },90);
            });
        }
        @JavascriptInterface public void hideSoftKeyboard(){
            runOnUiThread(()->{
                if(webView==null)return;
                InputMethodManager imm=(InputMethodManager)getSystemService(Context.INPUT_METHOD_SERVICE);
                if(imm!=null)imm.hideSoftInputFromWindow(webView.getWindowToken(),0);
            });
        }
        @JavascriptInterface public void printPdf(String base64,String title){
            runOnUiThread(()->{
                try{
                    byte[] bytes=Base64.decode(base64,Base64.DEFAULT);
                    File f=new File(getCacheDir(),safe(title,"치료내역서.pdf"));
                    try(FileOutputStream out=new FileOutputStream(f)){out.write(bytes);}
                    PrintManager pm=(PrintManager)getSystemService(Context.PRINT_SERVICE);
                    pm.print(title,new PdfFilePrintAdapter(f,title),new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).setColorMode(PrintAttributes.COLOR_MODE_COLOR).build());
                }catch(Exception e){Toast.makeText(MainActivity.this,"인쇄 준비 실패: "+e.getMessage(),Toast.LENGTH_LONG).show();}
            });
        }
    }

    private static class PdfFilePrintAdapter extends PrintDocumentAdapter {
        private final File file; private final String title;
        PdfFilePrintAdapter(File f,String t){file=f;title=t;}
        @Override public void onLayout(PrintAttributes oldA,PrintAttributes newA,CancellationSignal cancellation,LayoutResultCallback callback,Bundle extras){
            if(cancellation.isCanceled()){callback.onLayoutCancelled();return;}
            callback.onLayoutFinished(new PrintDocumentInfo.Builder(title).setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).setPageCount(PrintDocumentInfo.PAGE_COUNT_UNKNOWN).build(),true);
        }
        @Override public void onWrite(PageRange[] pages,ParcelFileDescriptor destination,CancellationSignal cancellation,WriteResultCallback callback){
            try(InputStream in=new FileInputStream(file);OutputStream out=new FileOutputStream(destination.getFileDescriptor())){
                byte[] buf=new byte[32768];int n;while((n=in.read(buf))>0){if(cancellation.isCanceled()){callback.onWriteCancelled();return;}out.write(buf,0,n);}out.flush();callback.onWriteFinished(new PageRange[]{PageRange.ALL_PAGES});
            }catch(Exception e){callback.onWriteFailed(e.getMessage());}
        }
    }

    @Override public void onBackPressed(){
        if(webView!=null&&webView.canGoBack())webView.goBack();
        else new AlertDialog.Builder(this).setMessage("전자차트 앱을 종료할까요?").setPositiveButton("종료",(d,w)->finish()).setNegativeButton("취소",null).show();
    }
}
