package eg.wahda.wnos;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

/** Plain downloading and checking, no Android in it. */
class Up {
    interface Step { void at(long done, long all); }
    static class Bad extends IOException { Bad(String m) { super(m); } }

    private static HttpURLConnection open(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(12000); c.setReadTimeout(20000); c.setUseCaches(false); c.setInstanceFollowRedirects(true);
        if (c.getResponseCode() != 200) { c.disconnect(); throw new IOException("HTTP " + c.getResponseCode()); }
        return c;
    }
    static String text(String url) throws IOException {
        HttpURLConnection c = open(url);
        try { InputStream in = c.getInputStream(); ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int n; while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > 200000) throw new IOException("too long"); } return o.toString("UTF-8"); }
        finally { c.disconnect(); }
    }
    static void file(String url, File to, String sha, Step step) throws IOException {
        File part = new File(to.getPath() + ".part"); HttpURLConnection c = open(url);
        try {
            long all = c.getContentLength(), done = 0; InputStream in = c.getInputStream(); FileOutputStream o = new FileOutputStream(part);
            try { byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) { o.write(b, 0, n); done += n; if (done > 200000000L) throw new IOException("too long"); step.at(done, all); } o.getFD().sync(); } finally { o.close(); }
        } finally { c.disconnect(); }
        if (!sha.equals(sha(part))) { part.delete(); throw new Bad("sha"); }
        to.delete(); if (!part.renameTo(to)) throw new IOException("rename");
    }
    static String sha(File f) throws IOException {
        try { MessageDigest d = MessageDigest.getInstance("SHA-256"); FileInputStream in = new FileInputStream(f); try { byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) d.update(b, 0, n); } finally { in.close(); } StringBuilder s = new StringBuilder(); for (byte x : d.digest()) s.append(String.format("%02x", x)); return s.toString(); }
        catch (java.security.NoSuchAlgorithmException e) { throw new IOException(e); }
    }
}
