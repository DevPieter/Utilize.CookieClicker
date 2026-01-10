Game.registerMod("utilize", {
    init: function () {

        this.initListeners();

        if (!Game._utilizeHooked) {
            Game._utilizeHooked = true;
            this.initHooks();
        }
    },
    initListeners: function () {
        if (!this._listeners) this._listeners = {};
        if (!this._listeners.updateMenu) this._listeners.updateMenu = [];
    },
    initHooks: function () {
        this._updateMenu = Game.UpdateMenu;
        const MOD = this;

        Game.UpdateMenu = function () {
            MOD._updateMenu.apply(this, arguments);
            if (Game.onMenu !== 'prefs') return;

            const menu = l('menu');
            if (!menu) return;

            // Cookie Clicker adds a spacer, we need to remove it to avoid excessive spacing
            const spacer = menu.querySelector('div[style="height:128px;"]');
            if (spacer) menu.removeChild(spacer);

            const block = MOD.writeSettingBlock(menu);

            MOD._listeners.updateMenu.forEach(callback => callback(block, menu));

            // Here we add the spacer back in
            const spacerNew = document.createElement('div');
            spacerNew.style.height = '128px';
            menu.appendChild(spacerNew);
        };
    },
    subscribeToMenu: function (callback) {
        this.initListeners();
        this._listeners.updateMenu.push(callback);
    },
    writeSettingBlock: function (parent) {
        const block = document.createElement('div');
        block.className = 'block';
        block.style.padding = '0px';
        block.style.margin = '8px 4px';

        block.style.display = 'flex';
        block.style.flexDirection = 'column';
        block.style.gap = '12px';

        const subsection = document.createElement('div');
        subsection.className = 'subsection';
        subsection.style.padding = '0px';

        const header = document.createElement('div');
        header.className = 'title';
        header.textContent = 'Mod Settings';

        subsection.appendChild(header);
        subsection.appendChild(block);

        parent.appendChild(subsection);
        return block;
    },
    writeCategoryBlock: function (parent, categoryName) {
        const title = document.createElement('div');
        title.textContent = categoryName;
        title.style.fontSize = '16px';
        title.style.marginTop = '8px';
        title.style.marginLeft = '8px';
        title.style.paddingLeft = '8px';
        title.style.fontWeight = 'bold';

        const listing = document.createElement('div');
        listing.className = 'listing';

        listing.style.display = 'flex';
        listing.style.flexDirection = 'column';
        listing.style.gap = '2px';

        const container = document.createElement('div');
        container.appendChild(title);
        container.appendChild(listing);

        parent.appendChild(container);
        return listing;
    },
    writeButton: function (parent, id, label, enabled, callback) {
        const a = document.createElement('a');
        a.id = id;

        a.addEventListener('click', event => {
            PlaySound('snd/tick.mp3');

            callback();
            update();
        });

        function update() {
            a.className = `smallFancyButton prefButton option${enabled() ? '' : ' off'}`;
            a.textContent = label + ': ' + (enabled() ? 'ON' : 'OFF');
        }

        update();
        parent.appendChild(a);
        return a;
    }
});