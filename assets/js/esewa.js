// Seed2Greens - eSewa redirect helper
// Auto-submits the hidden eSewa payment form on esewa-initiate.php
// so the user doesn't have to click a button.

document.addEventListener('DOMContentLoaded', function () {

    var form = document.getElementById('esewaForm');

    if (form) {

        setTimeout(function () {

            form.submit();

        }, 400);

    }

});