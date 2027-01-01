package eg.wahda.wnos;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;

/** The phone's installer answers here. Not open to other apps. */
public class Done extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE); Main m = Main.me;
        if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent ask = i.getParcelableExtra(Intent.EXTRA_INTENT);
            try { if (m != null) m.startActivity(ask); else c.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { if (m != null) m.say("fail", 0); }
        } else if (m != null && st != PackageInstaller.STATUS_SUCCESS) m.say(st == PackageInstaller.STATUS_FAILURE_ABORTED ? "cancel" : st == PackageInstaller.STATUS_FAILURE_STORAGE ? "space" : "fail", 0);
    }
}
