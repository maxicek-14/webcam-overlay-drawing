using System.Reflection;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal sealed class MainForm : Form
{
    private readonly WebView2 webView = new() { Dock = DockStyle.Fill };
    private readonly string contentFolder = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "WebcamOverlay",
        "Content");

    public MainForm()
    {
        Text = "Webcam Overlay";
        Icon = SystemIcons.Application;
        StartPosition = FormStartPosition.CenterScreen;
        ClientSize = new Size(1280, 800);
        MinimumSize = new Size(640, 480);
        Controls.Add(webView);
        Load += InitializeWebViewAsync;
    }

    private async void InitializeWebViewAsync(object? sender, EventArgs e)
    {
        try
        {
            ExtractAssets();
            var userDataFolder = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "WebcamOverlay",
                "WebView2");
            var environment = await CoreWebView2Environment.CreateAsync(userDataFolder: userDataFolder);
            await webView.EnsureCoreWebView2Async(environment);
            webView.CoreWebView2.PermissionRequested += HandlePermissionRequested;
            webView.CoreWebView2.SetVirtualHostNameToFolderMapping(
                "trace-app.local",
                contentFolder,
                CoreWebView2HostResourceAccessKind.Allow);
            webView.Source = new Uri("https://trace-app.local/index.html");
        }
        catch (WebView2RuntimeNotFoundException error)
        {
            ShowStartupError("WebView2 is required", $"Install the Microsoft Edge WebView2 Runtime, then reopen Webcam Overlay.\n\n{error.Message}");
        }
        catch (COMException error)
        {
            ShowStartupError("Could not start Webcam Overlay", error.Message);
        }
        catch (IOException error)
        {
            ShowStartupError("Could not load Webcam Overlay", error.Message);
        }
        catch (UnauthorizedAccessException error)
        {
            ShowStartupError("Could not load Webcam Overlay", error.Message);
        }
        catch (InvalidOperationException error)
        {
            ShowStartupError("Could not start Webcam Overlay", error.Message);
        }
    }

    private void HandlePermissionRequested(object? sender, CoreWebView2PermissionRequestedEventArgs e)
    {
        if (e.PermissionKind != CoreWebView2PermissionKind.Camera)
        {
            return;
        }

        var choice = MessageBox.Show(
            this,
            "Allow Webcam Overlay to use your camera?",
            "Camera permission",
            MessageBoxButtons.YesNo,
            MessageBoxIcon.Question);
        e.State = choice == DialogResult.Yes
            ? CoreWebView2PermissionState.Allow
            : CoreWebView2PermissionState.Deny;
        e.Handled = true;
    }

    private void ExtractAssets()
    {
        Directory.CreateDirectory(contentFolder);
        var assembly = Assembly.GetExecutingAssembly();
        var assets = new[]
        {
            (ResourceName: "WebcamOverlay.index.html", FileName: "index.html"),
            (ResourceName: "WebcamOverlay.styles.css", FileName: "styles.css"),
            (ResourceName: "WebcamOverlay.app.js", FileName: "app.js")
        };

        foreach (var asset in assets)
        {
            using var resource = assembly.GetManifestResourceStream(asset.ResourceName)
                ?? throw new InvalidOperationException($"Embedded app asset not found: {asset.ResourceName}");
            using var file = File.Create(Path.Combine(contentFolder, asset.FileName));
            resource.CopyTo(file);
        }
    }

    private void ShowStartupError(string title, string message)
    {
        MessageBox.Show(this, message, title, MessageBoxButtons.OK, MessageBoxIcon.Error);
        Close();
    }
}
