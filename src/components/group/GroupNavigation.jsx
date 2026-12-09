function GroupNavigation({ activeSection, setActiveSection, isMember }) {

    function buttonClass(section) {
        return activeSection === section ? 'btn btn-primary' : 'btn btn-outline-primary';
    }
    return (
        <div className="d-flex flex-wrap gap-2 mb-4">
            {isMember && (
            <button className={buttonClass('home')}
                onClick={() => setActiveSection('home')}>
                Arvostelut
            </button>)}
            {isMember && (
            <button
                className={buttonClass('lists')}
                onClick={() => setActiveSection('lists')}>
                Elokuvalistat
            </button>)}
            <button className={buttonClass('members')}
                onClick={() => setActiveSection('members')}>
                Jäsenet
            </button>
            {isMember && (
                <button className={buttonClass('chat')}
                        onClick={() => setActiveSection('chat')}>
                        Keskustelu
                </button>)}
            {isMember && (  
            <button className={buttonClass('management')}
                onClick={() => setActiveSection('management')}>
                Hallinta
            </button>)}
        </div>
    );
}

export default GroupNavigation;
