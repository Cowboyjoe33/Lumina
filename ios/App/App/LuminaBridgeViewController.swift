import Capacitor

class LuminaBridgeViewController: CAPBridgeViewController {
    override open func instanceDescriptor() -> InstanceDescriptor {
        LuminaUpdateStore.prepareLaunch()
        return super.instanceDescriptor()
    }

    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(LuminaUpdatesPlugin())
    }
}
