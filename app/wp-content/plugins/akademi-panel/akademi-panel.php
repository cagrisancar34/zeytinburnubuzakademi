<?php
/*
Plugin Name: Akademi Giriş ve Rol Yönetimi
Description: Yönetici, Antrenör ve Sporcu rolleri ile giriş ve özel panel gösterimi sağlar.
Version: 1.0
Author: Akademi IT
*/

// Roller eklensin
function akademi_custom_roles() {
    add_role('antrenor', 'Antrenör', array('read' => true));
    add_role('sporcu', 'Sporcu', array('read' => true));
}
register_activation_hook(__FILE__, 'akademi_custom_roles');

// Roller kaldırılırken silinsin
function akademi_remove_custom_roles() {
    remove_role('antrenor');
    remove_role('sporcu');
}
register_deactivation_hook(__FILE__, 'akademi_remove_custom_roles');

// Yönetici paneli için ayarlar menüsü ekle
add_action('admin_menu', function() {
    add_menu_page(
        'Akademi Panel Ayarları',
        'Akademi Panel',
        'manage_options',
        'akademi-panel-settings',
        'akademi_panel_settings_page',
        'dashicons-welcome-widgets-menus',
        60
    );
});

// Medya yükleme için WordPress medya seçici scripti eklensin
add_action('admin_enqueue_scripts', function($hook) {
    if ($hook === 'toplevel_page_akademi-panel-settings') {
        wp_enqueue_media();
        wp_enqueue_script('akademi-panel-media', plugin_dir_url(__FILE__).'media.js', [], null, true);
    }
});

// Ayarlar sayfası içeriği
function akademi_panel_settings_page() {
    // Kayıt işlemi
    if (isset($_POST['akademi_panel_save'])) {
        check_admin_referer('akademi_panel_save');
        $fields = [
            'banner_url', 'logo_url', 'kurum_baslik', 'kurum_alt_baslik', 'iletisim_tel',
            'on_kayit_text', 'on_kayit_link', 'rez_text', 'rez_link',
            'instagram', 'whatsapp', 'maps_coords', 'hakkimizda',
            'iletisim_tel2', 'iletisim_mail', 'iletisim_adres', 'maps_embed'
        ];
        foreach ($fields as $f) {
            update_option('akademi_panel_' . $f, sanitize_text_field($_POST[$f] ?? ''));
        }
        echo '<div class="updated"><p>Ayarlar kaydedildi.</p></div>';
    }
    // Form değerleri
    $get = function($k, $d='') { return esc_attr(get_option('akademi_panel_' . $k, $d)); };
    ?>
    <div class="wrap"><h1>Akademi Panel Ayarları</h1>
    <form method="post">
    <?php wp_nonce_field('akademi_panel_save'); ?>
    <table class="form-table">
    <tr><th>Banner Görseli</th><td>
        <input type="text" id="banner_url" name="banner_url" value="<?=$get('banner_url','')?>" style="width:300px">
        <button type="button" class="button" id="banner_upload_btn">Yükle</button><br>
        <?php if($get('banner_url')): ?><img src="<?=$get('banner_url')?>" style="max-width:200px;margin-top:8px;" /><?php endif; ?>
    </td></tr>
    <tr><th>Logo Görseli</th><td>
        <input type="text" id="logo_url" name="logo_url" value="<?=$get('logo_url','')?>" style="width:300px">
        <button type="button" class="button" id="logo_upload_btn">Yükle</button><br>
        <?php if($get('logo_url')): ?><img src="<?=$get('logo_url')?>" style="max-width:100px;margin-top:8px;" /><?php endif; ?>
    </td></tr>
    <tr><th>Kurum Başlığı</th><td><input type="text" name="kurum_baslik" value="<?=$get('kurum_baslik','Elit Kids')?>" style="width:300px"></td></tr>
    <tr><th>Alt Başlık</th><td><input type="text" name="kurum_alt_baslik" value="<?=$get('kurum_alt_baslik','Silivri/İstanbul')?>" style="width:300px"></td></tr>
    <tr><th>İletişime Geç Telefon</th><td><input type="text" name="iletisim_tel" value="<?=$get('iletisim_tel','5555555555')?>"></td></tr>
    <tr><th>Ön Kayıt Buton Metni</th><td><input type="text" name="on_kayit_text" value="<?=$get('on_kayit_text','Ön kayıt ol')?>"></td></tr>
    <tr><th>Ön Kayıt Linki</th><td><input type="text" name="on_kayit_link" value="<?=$get('on_kayit_link','') ?>" style="width:300px"></td></tr>
    <tr><th>Rezervasyon Buton Metni</th><td><input type="text" name="rez_text" value="<?=$get('rez_text','Rezervasyon Yap')?>"></td></tr>
    <tr><th>Rezervasyon Linki</th><td><input type="text" name="rez_link" value="<?=$get('rez_link','') ?>" style="width:300px"></td></tr>
    <tr><th>Instagram Linki</th><td><input type="text" name="instagram" value="<?=$get('instagram','https://instagram.com')?>" style="width:300px"></td></tr>
    <tr><th>WhatsApp Telefon</th><td><input type="text" name="whatsapp" value="<?=$get('whatsapp','905377720310')?>"></td></tr>
    <tr><th>Google Maps Koordinatları</th><td><input type="text" name="maps_coords" value="<?=$get('maps_coords','41.0733491,28.2448092')?>"></td></tr>
    <tr><th>Hakkımızda Yazısı</th><td><textarea name="hakkimizda" rows="4" style="width:400px"><?=$get('hakkimizda','Kortlarda buluşan tutku, disiplin ve eğlence!...')?></textarea></td></tr>
    <tr><th>Konum (Google Maps Embed Kod)</th><td><textarea name="maps_embed" rows="3" style="width:400px"><?=$get('maps_embed','')?></textarea><br><small>Varsa özel embed kodu girin, yoksa yukarıdaki koordinat kullanılır.</small></td></tr>
    <tr><th>İletişim Telefon</th><td><input type="text" name="iletisim_tel2" value="<?=$get('iletisim_tel2','5555555555')?>"></td></tr>
    <tr><th>İletişim E-posta</th><td><input type="text" name="iletisim_mail" value="<?=$get('iletisim_mail','test@gmail.com')?>"></td></tr>
    <tr><th>İletişim Adres</th><td><input type="text" name="iletisim_adres" value="<?=$get('iletisim_adres','Silivri/İstanbul')?>" style="width:300px"></td></tr>
    </table>
    <p><input type="submit" name="akademi_panel_save" class="button button-primary" value="Kaydet"></p>
    </form></div>
    <script>
    jQuery(document).ready(function($){
        var banner_uploader, logo_uploader;
        $('#banner_upload_btn').on('click', function(e){
            e.preventDefault();
            if(banner_uploader){ banner_uploader.open(); return; }
            banner_uploader = wp.media({ title: 'Banner Seç', button: { text: 'Seç' }, multiple: false });
            banner_uploader.on('select', function(){
                var attachment = banner_uploader.state().get('selection').first().toJSON();
                $('#banner_url').val(attachment.url);
            });
            banner_uploader.open();
        });
        $('#logo_upload_btn').on('click', function(e){
            e.preventDefault();
            if(logo_uploader){ logo_uploader.open(); return; }
            logo_uploader = wp.media({ title: 'Logo Seç', button: { text: 'Seç' }, multiple: false });
            logo_uploader.on('select', function(){
                var attachment = logo_uploader.state().get('selection').first().toJSON();
                $('#logo_url').val(attachment.url);
            });
            logo_uploader.open();
        });
    });
    </script>
    <?php
}

// --- Akademi Panel: Kendi Üyelik Sistemi (akdm_athletes ve akdm_staff ile giriş) ---
function akademi_custom_login() {
    global $wpdb;
    if (isset($_POST['akdm_custom_login'])) {
        $username = sanitize_text_field($_POST['akdm_username']);
        $password = $_POST['akdm_password'];
        // Önce staff tablosunda ara
        $staff = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$wpdb->prefix}akdm_staff WHERE (username = %s OR email = %s)", $username, $username));
        if ($staff && password_verify($password, $staff->password)) {
            $_SESSION['akdm_user'] = [
                'id' => $staff->id,
                'role' => $staff->role, // 'admin' | 'antrenor'
                'name' => $staff->name,
                'type' => 'staff'
            ];
            echo '<script>location.reload();</script>';
            exit;
        }
        // Sonra sporcu tablosunda ara
        $athlete = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$wpdb->prefix}akdm_athletes WHERE (username = %s OR email = %s)", $username, $username));
        if ($athlete && password_verify($password, $athlete->password)) {
            $_SESSION['akdm_user'] = [
                'id' => $athlete->id,
                'role' => 'sporcu',
                'name' => $athlete->name,
                'type' => 'athlete'
            ];
            echo '<script>location.reload();</script>';
            exit;
        }
        echo '<div style="color:red; margin-top:10px;">Giriş başarısız!</div>';
    }
    if (isset($_POST['akdm_custom_logout'])) {
        unset($_SESSION['akdm_user']);
        echo '<script>location.reload();</script>';
        exit;
    }
}
add_action('init', function(){ if(!session_id()) session_start(); });
add_action('wp', 'akademi_custom_login');

// Kısa kod: [akademi_panel]
function akademi_panel_shortcode() {
    ob_start();

    // PHP session başlat (WordPress ile çakışmaması için)
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    // Ayarları çek
    $get = function($k, $d='') { return get_option('akademi_panel_' . $k, $d); };
    $banner_url = esc_url($get('banner_url','https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80'));
    $logo_url = esc_url($get('logo_url','https://i.ibb.co/6bQ6Q0J/atm-logo.png'));
    $kurum_baslik = esc_html($get('kurum_baslik','Elit Kids'));
    $kurum_alt_baslik = esc_html($get('kurum_alt_baslik','Silivri/İstanbul'));
    $iletisim_tel = esc_html($get('iletisim_tel','5555555555'));
    $on_kayit_text = esc_html($get('on_kayit_text','Ön kayıt ol'));
    $on_kayit_link = esc_url($get('on_kayit_link',''));
    $rez_text = esc_html($get('rez_text','Rezervasyon Yap'));
    $rez_link = esc_url($get('rez_link',''));
    $instagram = esc_url($get('instagram','https://instagram.com'));
    $whatsapp = esc_html($get('whatsapp','905377720310'));
    $maps_coords = esc_html($get('maps_coords','41.0733491,28.2448092'));
    $hakkimizda = esc_html($get('hakkimizda','Kortlarda buluşan tutku, disiplin ve eğlence!...'));
    $maps_embed = $get('maps_embed','');
    $iletisim_tel2 = esc_html($get('iletisim_tel2','5555555555'));
    $iletisim_mail = esc_html($get('iletisim_mail','test@gmail.com'));
    $iletisim_adres = esc_html($get('iletisim_adres','Silivri/İstanbul'));

    // ...stil ve HTML kodları değişmeden devam...

    // Banner, logo, iletişim, hakkımızda, konum bölümlerini ekle
    echo '<div class="akademi-banner" style="width:100%;max-height:320px;overflow:hidden;position:relative;">';
    echo '<img src="'.$banner_url.'" alt="Banner" style="width:100%;object-fit:cover;max-height:320px;">';
    echo '<div style="position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.35);"></div>';
    echo '<img src="'.$logo_url.'" alt="Logo" style="position:absolute;left:32px;bottom:32px;width:100px;height:100px;object-fit:contain;background:#fff;border-radius:16px;padding:8px;box-shadow:0 2px 12px #0002;z-index:2;">';
    echo '<div style="position:absolute;left:150px;bottom:32px;color:#fff;z-index:2;">';
    echo '<h1 style="margin:0;font-size:2.2rem;font-weight:700;">'.$kurum_baslik.'</h1>';
    echo '<div style="font-size:1.1rem;opacity:0.85;">'.$kurum_alt_baslik.'</div>';
    echo '</div>';
    echo '</div>';

    echo '<div class="akademi-hakkinda" style="max-width:900px;margin:32px auto 0 auto;padding:24px 32px;background:#fff;border-radius:18px;box-shadow:0 2px 16px #0001;">';
    echo '<h2 style="color:#1976d2;font-size:1.4rem;margin-bottom:10px;">Hakkımızda</h2>';
    echo '<div style="font-size:1.1rem;line-height:1.7;">'.$hakkimizda.'</div>';
    echo '</div>';

    echo '<div class="akademi-iletisim" style="max-width:900px;margin:32px auto 0 auto;padding:24px 32px;background:#fff;border-radius:18px;box-shadow:0 2px 16px #0001;display:flex;flex-wrap:wrap;gap:32px;align-items:flex-start;">';
    echo '<div style="flex:1 1 220px;min-width:220px;">';
    echo '<h3 style="color:#1976d2;font-size:1.1rem;margin-bottom:8px;">İletişim</h3>';
    echo '<div><b>Telefon:</b> <a href="tel:'.$iletisim_tel2.'">'.$iletisim_tel2.'</a></div>';
    echo '<div><b>E-posta:</b> <a href="mailto:'.$iletisim_mail.'">'.$iletisim_mail.'</a></div>';
    echo '<div><b>Adres:</b> '.$iletisim_adres.'</div>';
    echo '<div style="margin-top:10px;">';
    if ($instagram) echo '<a href="'.$instagram.'" target="_blank" style="margin-right:10px;"><img src="https://cdn-icons-png.flaticon.com/512/2111/2111463.png" width="24" style="vertical-align:middle;" alt="Instagram"></a>';
    if ($whatsapp) echo '<a href="https://wa.me/'.$whatsapp.'" target="_blank"><img src="https://cdn-icons-png.flaticon.com/512/733/733585.png" width="24" style="vertical-align:middle;" alt="WhatsApp"></a>';
    echo '</div>';
    echo '</div>';
    echo '<div style="flex:2 1 320px;min-width:320px;">';
    echo '<h3 style="color:#1976d2;font-size:1.1rem;margin-bottom:8px;">Konum</h3>';
    if ($maps_embed) {
        echo '<div style="width:100%;height:220px;">'.$maps_embed.'</div>';
    } else {
        echo '<iframe width="100%" height="220" style="border:0;border-radius:12px;" loading="lazy" allowfullscreen src="https://maps.google.com/maps?q='.$maps_coords.'&z=15&output=embed"></iframe>';
    }
    echo '</div>';
    echo '</div>';

    // Giriş/çıkış ve panel gösterimi
    $is_wp_user = is_user_logged_in();
    $is_custom_user = isset($_SESSION['akademi_user']);
    $custom_user = $is_custom_user ? $_SESSION['akademi_user'] : null;

    // Giriş işlemi (Önce özel üyelik, sonra WordPress)
    if (isset($_POST['akademi_login'])) {
        global $wpdb;
        $username = sanitize_text_field($_POST['akademi_username']);
        $password = $_POST['akademi_password'];
        $user_found = false;
        // Önce staff tablosunda ara
        $staff = $wpdb->get_row($wpdb->prepare("SELECT * FROM akdm_staff WHERE (username = %s OR email = %s) LIMIT 1", $username, $username));
        if ($staff && password_verify($password, $staff->password)) {
            $_SESSION['akademi_user'] = [
                'id' => $staff->id,
                'role' => $staff->role,
                'name' => $staff->name,
                'email' => $staff->email
            ];
            $user_found = true;
            echo '<script>location.reload();</script>';
            exit;
        }
        // Sonra athletes tablosunda ara
        $athlete = $wpdb->get_row($wpdb->prepare("SELECT * FROM akdm_athletes WHERE (username = %s OR email = %s) LIMIT 1", $username, $username));
        if ($athlete && password_verify($password, $athlete->password)) {
            $_SESSION['akademi_user'] = [
                'id' => $athlete->id,
                'role' => 'sporcu',
                'name' => $athlete->name,
                'email' => $athlete->email
            ];
            $user_found = true;
            echo '<script>location.reload();</script>';
            exit;
        }
        // WordPress kullanıcısı olarak dene
        if (!$user_found) {
            $creds = array(
                'user_login'    => $username,
                'user_password' => $password,
                'remember'      => true
            );
            $user = wp_signon($creds, false);
            if (!is_wp_error($user)) {
                wp_set_current_user($user->ID);
                wp_set_auth_cookie($user->ID);
                echo '<script>location.reload();</script>';
                exit;
            } else {
                echo '<div style="color:red; margin-top:10px;">Giriş başarısız!</div>';
            }
        }
    }
    // Çıkış işlemi
    if (isset($_POST['akademi_logout'])) {
        if ($is_wp_user) {
            wp_logout();
        }
        if ($is_custom_user) {
            unset($_SESSION['akademi_user']);
        }
        // Yönlendirme ile çıkış sonrası sayfayı yenile
        wp_redirect($_SERVER['REQUEST_URI']);
        exit;
    }

    // Giriş yapılmamışsa giriş butonu ve modal
    if (!$is_wp_user && !$is_custom_user) {
        ?>
        <button class="akademi-login-btn" onclick="document.getElementById('akademiModalBg').style.display='block'">Üye Girişi</button>
        <div id="akademiModalBg" class="akademi-modal-bg">
          <div class="akademi-modal">
            <span class="akademi-modal-close" onclick="document.getElementById('akademiModalBg').style.display='none'">&times;</span>
            <h3 style="text-align:center; color:#ff9800;">Üye Girişi</h3>
            <form method="post">
              <input type="text" name="akademi_username" placeholder="Kullanıcı adı veya E-posta" required />
              <input type="password" name="akademi_password" placeholder="Parola" required />
              <input type="submit" name="akademi_login" value="Giriş Yap" />
            </form>
          </div>
        </div>
        <script>
        document.addEventListener('DOMContentLoaded', function() {
          var bg = document.getElementById('akademiModalBg');
          bg && bg.addEventListener('click', function(e) { if(e.target === bg) bg.style.display='none'; });
        });
        </script>
        <?php
    } else {
        // Giriş yapılmışsa profil ve çıkış butonları
        if ($is_wp_user) {
            $user = wp_get_current_user();
            $display_name = esc_html($user->display_name ? $user->display_name : $user->user_login);
            $role = $user->roles[0] ?? '';
        } else {
            $display_name = esc_html($custom_user['name']);
            $role = $custom_user['role'];
        }
        echo '<form method="post" style="position:absolute;top:24px;right:32px;z-index:1001;display:flex;gap:10px;">';
        echo '<button type="button" class="akademi-profile-btn" onclick="alert(\'Profil: $display_name\')">'.$display_name.'</button>';
        echo '<button type="submit" name="akademi_logout" class="akademi-logout-btn">Çıkış Yap</button>';
        echo '</form>';
        // Modern panel tasarımı (görseldeki gibi)
        echo '<div class="akademi-modern-panel" style="font-family:Inter,sans-serif;background:#f8fafc;padding:0 0 48px 0;">';
        // Üst başlık ve kullanıcı
        echo '<div style="display:flex;align-items:center;justify-content:space-between;padding:32px 32px 0 32px;">';
        echo '<div><h1 style="font-size:2rem;font-weight:700;margin:0 0 8px 0;">Spor Okulu Yönetim Sistemi</h1>';
        echo '<div style="font-size:1.1rem;color:#6b7280;max-width:600px;">Gelişmiş spor okulu yönetim sistemimiz ile tüm üyelerinizi tek bir platformda yönetin, takip edin ve organize edin.</div></div>';
        echo '<div style="font-size:1rem;color:#222;text-align:right;">'
            .$display_name.'<br><span style="font-size:0.95em;color:#6b7280;">Üye Fit Spor Kulübü</span></div>';
        echo '</div>';
        // Panel ana kutu
        echo '<div style="display:flex;max-width:1400px;margin:32px auto 0 auto;gap:32px;">';
        // Sol menü (dinamik sekme kontrolü için js ve aktif sekme)
        echo '<div id="akademi-panel-menu" style="background:linear-gradient(135deg,#e0e7ff 0%,#f0fdfa 100%);border-radius:18px;padding:32px 0 32px 0;width:240px;min-width:200px;display:flex;flex-direction:column;gap:8px;box-shadow:0 2px 16px #0001;">';
        $menu = [
            ['id'=>'panel','icon'=>'🏠','label'=>'Panel'],
            ['id'=>'uyeler','icon'=>'👥','label'=>'Üyeler'],
            ['id'=>'gruplar','icon'=>'🗂️','label'=>'Gruplar'],
            ['id'=>'yoklama','icon'=>'✅','label'=>'Yoklama'],
            ['id'=>'analizler','icon'=>'📊','label'=>'Analizler'],
        ];
        echo '<div style="font-weight:700;font-size:1.2rem;color:#1976d2;display:flex;align-items:center;gap:8px;padding:0 24px 24px 24px;"><span style="font-size:1.5em;">🏋️‍♂️</span> Üye Fit</div>';
        foreach($menu as $m) {
            echo '<a href="#" class="akdm-menu-link" data-tab="'.$m['id'].'" style="padding:10px 24px;color:#222;text-decoration:none;display:flex;align-items:center;gap:8px;border-radius:8px;font-weight:'.($m['id']==='panel'?'600':'400').';background:'.($m['id']==='panel'?'#fff':'none').';">';
            echo '<span>'.$m['icon'].'</span> '.$m['label'].'</a>';
        }
        echo '<div style="margin-top:32px;padding:0 24px;">';
        echo '<div style="font-size:0.95em;color:#888;margin-bottom:8px;">Hızlı İşlemler</div>';
        echo '<a href="#" style="padding:8px 0;display:block;color:#1976d2;text-decoration:none;font-weight:600;">+ Yeni Üye Ekle</a>';
        echo '<a href="#" style="padding:8px 0;display:block;color:#1976d2;text-decoration:none;font-weight:600;">Ön Kayıt</a>';
        echo '</div>';
        echo '</div>';
        // Sağ ana içerik (sekme ile değişen)
        echo '<div id="akademi-panel-content" style="flex:1;display:flex;flex-direction:column;gap:24px;">';
        // Panel sekmesi (varsayılan)
        echo '<div class="akdm-tab akdm-tab-panel">';
        // Kartlar: Toplam Üye, Aktif Grup
        global $wpdb;
        $total_members = (int)$wpdb->get_var("SELECT COUNT(*) FROM akdm_athletes");
        $active_groups = (int)$wpdb->get_var("SELECT COUNT(*) FROM akdm_sessions WHERE status='active'");
        echo '<div style="display:flex;gap:24px;">';
        echo '<div style="flex:1;background:#fff;border-radius:14px;padding:32px;box-shadow:0 2px 12px #0001;display:flex;align-items:center;justify-content:space-between;">';
        echo '<div><div style="font-size:1.1em;color:#888;">Toplam Üye</div><div style="font-size:2.5em;font-weight:700;color:#222;">'.$total_members.'</div></div>';
        echo '<div style="background:#fef3c7;border-radius:50%;width:40px;height:40px;display:flex;align-items:center;justify-content:center;"><span style="color:#f59e42;font-size:1.3em;">👥</span></div>';
        echo '</div>';
        echo '<div style="flex:1;background:#fff;border-radius:14px;padding:32px;box-shadow:0 2px 12px #0001;display:flex;align-items:center;justify-content:space-between;">';
        echo '<div><div style="font-size:1.1em;color:#888;">Aktif Grup</div><div style="font-size:2.5em;font-weight:700;color:#222;">'.$active_groups.'</div></div>';
        echo '<div style="background:#e0f2fe;border-radius:50%;width:40px;height:40px;display:flex;align-items:center;justify-content:center;"><span style="color:#38bdf8;font-size:1.3em;">📈</span></div>';
        echo '</div>';
        echo '</div>';
        // Bugünün Grupları
        $today = date('Y-m-d');
        $today_groups = $wpdb->get_results($wpdb->prepare("SELECT * FROM akdm_sessions WHERE FIND_IN_SET(DAYOFWEEK(NOW()), days) OR date = %s ORDER BY start_time ASC", $today));
        echo '<div style="background:#fff;border-radius:14px;padding:24px 32px;box-shadow:0 2px 12px #0001;">';
        echo '<div style="display:flex;align-items:center;justify-content:space-between;">';
        echo '<div style="font-size:1.1em;font-weight:600;">Bugünün Grupları</div>';
        echo '<div style="font-size:0.98em;color:#888;">'.date('d F Y l').'</div>';
        echo '</div>';
        foreach($today_groups as $g) {
            echo '<div style="margin-top:16px;padding:16px 0;border-bottom:1px solid #f1f1f1;display:flex;align-items:center;justify-content:space-between;">';
            echo '<div><b>'.$g->name.'</b> <span style="color:#888;font-size:0.98em;">'.$g->start_time.' - '.$g->end_time.'</span></div>';
            echo '<a href="#" style="background:#f0fdfa;color:#1976d2;padding:6px 18px;border-radius:8px;font-weight:600;text-decoration:none;">Yoklama Al <span style="font-size:1.1em;">↗️</span></a>';
            echo '</div>';
        }
        echo '</div>';
        // Son Bildirimler/Ödemeler
        $last_payments = $wpdb->get_results("SELECT * FROM akdm_school_payments ORDER BY date DESC LIMIT 3");
        echo '<div style="background:#fff;border-radius:14px;padding:24px 32px;box-shadow:0 2px 12px #0001;">';
        echo '<div style="display:flex;align-items:center;justify-content:space-between;">';
        echo '<div style="font-size:1.1em;font-weight:600;">Son Bildirimler</div>';
        echo '<a href="#" style="font-size:0.98em;color:#1976d2;text-decoration:none;">Tümünü Gör</a>';
        echo '</div>';
        foreach($last_payments as $p) {
            echo '<div style="margin-top:16px;padding:12px 0;border-bottom:1px solid #f1f1f1;display:flex;align-items:center;justify-content:space-between;">';
            echo '<div><b>Hatırlatma Gönderildi</b><br><span style="font-size:0.98em;color:#888;">Ödeme: '.number_format($p->amount,0,',','.').' TL - '.$p->description.'</span></div>';
            echo '<div style="font-size:0.95em;color:#888;">'.date('d.m.Y',strtotime($p->date)).'</div>';
            echo '</div>';
        }
        echo '</div>';
        echo '</div>'; // sağ ana içerik
        echo '</div>'; // panel ana kutu
        echo '</div>'; // akademi-modern-panel
        // Sağ ana içerik (sekme ile değişen)
        echo '<div id="akademi-panel-content" style="flex:1;display:flex;flex-direction:column;gap:24px;">';
        // Panel sekmesi (varsayılan)
        echo '<div class="akdm-tab akdm-tab-panel">';
        // ...panel kartları ve özetler (mevcut kod)...
        echo '</div>';
        // Üyeler sekmesi
        echo '<div class="akdm-tab akdm-tab-uyeler" style="display:none;">';
        $athletes = $wpdb->get_results("SELECT * FROM akdm_athletes ORDER BY name ASC");
        echo '<h2 style="font-size:1.3em;color:#1976d2;margin-bottom:18px;">Tüm Üyeler</h2>';
        if ($athletes && count($athletes) > 0) {
            echo '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;background:#fff;border-radius:12px;box-shadow:0 2px 12px #0001;">';
            echo '<tr style="background:#f3f4f6;"><th style="padding:12px 8px;">Ad Soyad</th><th>E-posta</th><th>Telefon</th><th>Durum</th></tr>';
            foreach($athletes as $a) {
                echo '<tr><td style="padding:10px 8px;">'.esc_html($a->name).'</td><td>'.esc_html($a->email ?? '-').'</td><td>'.esc_html($a->phone ?? '-').'</td><td>'.esc_html($a->status ?? '-').'</td></tr>';
            }
            echo '</table></div>';
        } else {
            echo '<div style="background:#fff;padding:32px;border-radius:12px;box-shadow:0 2px 12px #0001;">Hiç sporcu kaydı bulunamadı.</div>';
        }
        echo '</div>';
        // Gruplar sekmesi
        echo '<div class="akdm-tab akdm-tab-gruplar" style="display:none;">';
        $groups = $wpdb->get_results("SELECT * FROM akdm_sessions ORDER BY name ASC");
        echo '<h2 style="font-size:1.3em;color:#1976d2;margin-bottom:18px;">Tüm Gruplar</h2>';
        echo '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;background:#fff;border-radius:12px;box-shadow:0 2px 12px #0001;">';
        echo '<tr style="background:#f3f4f6;"><th style="padding:12px 8px;">Grup Adı</th><th>Günler</th><th>Saat</th><th>Durum</th></tr>';
        foreach($groups as $g) {
            echo '<tr><td style="padding:10px 8px;">'.esc_html($g->name).'</td><td>'.esc_html($g->days).'</td><td>'.esc_html($g->start_time).' - '.esc_html($g->end_time).'</td><td>'.esc_html($g->status).'</td></tr>';
        }
        echo '</table></div>';
        echo '</div>';
        // Yoklama sekmesi
        echo '<div class="akdm-tab akdm-tab-yoklama" style="display:none;">';
        $attendances = $wpdb->get_results("SELECT * FROM akdm_attendance ORDER BY date DESC LIMIT 30");
        echo '<h2 style="font-size:1.3em;color:#1976d2;margin-bottom:18px;">Yoklama Kayıtları</h2>';
        echo '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;background:#fff;border-radius:12px;box-shadow:0 2px 12px #0001;">';
        echo '<tr style="background:#f3f4f6;"><th style="padding:12px 8px;">Tarih</th><th>Grup</th><th>Üye</th><th>Durum</th></tr>';
        foreach($attendances as $at) {
            echo '<tr><td style="padding:10px 8px;">'.date('d.m.Y',strtotime($at->date)).'</td><td>'.esc_html($at->group_name).'</td><td>'.esc_html($at->athlete_name).'</td><td>'.esc_html($at->status).'</td></tr>';
        }
        echo '</table></div>';
        echo '</div>';
        // Analizler sekmesi (örnek)
        echo '<div class="akdm-tab akdm-tab-analizler" style="display:none;">';
        echo '<h2 style="font-size:1.3em;color:#1976d2;margin-bottom:18px;">Analizler</h2>';
        echo '<div style="background:#fff;padding:32px;border-radius:12px;box-shadow:0 2px 12px #0001;">';
        echo '<p>Burada istatistiksel analizler ve grafikler gösterilebilir.</p>';
        echo '</div>';
        echo '</div>';
        // JS ile sekme geçişi
        echo '<script>
        document.querySelectorAll(".akdm-menu-link").forEach(function(link){
            link.addEventListener("click",function(e){
                e.preventDefault();
                var tab = this.getAttribute("data-tab");
                document.querySelectorAll(".akdm-menu-link").forEach(function(l){l.style.background="none";l.style.fontWeight="400";});
                this.style.background="#fff";this.style.fontWeight="600";
                document.querySelectorAll(".akdm-tab").forEach(function(t){t.style.display="none";});
                document.querySelector(".akdm-tab-"+tab).style.display="block";
            });
        });
        </script>';
        echo '</div>';
        echo '</div>';
        echo '</div>';
    }
    // ...kalan HTML...
    return ob_get_clean();
}
add_shortcode('akademi_panel', 'akademi_panel_shortcode');
