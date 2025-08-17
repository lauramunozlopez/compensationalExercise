/* A builder class to simplify the task of creating HTML elements */
class ElementCreator {
    constructor(tag) {
        this.element = document.createElement(tag);
    }

    id(id) {
        this.element.id = id;
        return this;
    }

    class(clazz) {
        this.element.class = clazz;
        return this;
    }

    text(content) {
        this.element.innerHTML = content;
        return this;
    }

    with(name, value) {
        this.element.setAttribute(name, value)
        return this;
    }

    listener(name, listener) {
        this.element.addEventListener(name, listener)
        return this;
    }

    append(child) {
        child.appendTo(this.element);
        return this;
    }

    prependTo(parent) {
        parent.prepend(this.element);
        return this.element;
    }

    appendTo(parent) {
        parent.append(this.element);
        return this.element;
    }

    insertBefore(parent, sibling) {
        parent.insertBefore(this.element, sibling);
        return this.element;
    }

    replace(parent, sibling) {
        parent.replaceChild(this.element, sibling);
        return this.element;
    }
}

/* A class representing a resource. This class is used per default when receiving the
   available resources from the server (see end of this file).
   You can (and probably should) rename this class to match with whatever name you
   used for your resource on the server-side.
 */
class Resource {

    /* If you want to know more about this form of getters, read this:
     * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get */
    get idforDOM() {
        return `resource-${this.id}`;
    }

}

function add(resource, sibling) {

    const creator = new ElementCreator("article")
        .id(resource.idforDOM);

    /* Task 2: Instead of the name property of the example resource, add the properties of
       your resource to the DOM. If you do not have the name property in your resource,
       start by removing the h2 element that currently represents the name. For the 
       properties of your object you can use whatever html element you feel represents
       your data best, e.g., h2, paragraphs, spans, ... 
       Also, you don't have to use the ElementCreator if you don't want to and add the
       elements manually. */

    creator
        .append(new ElementCreator("h2").text(`Name: ${resource.name}`))
        .append(new ElementCreator("p").text(`Age: ${resource.age}`))
        .append(new ElementCreator("p").text(`Is Student: ${resource.isStudent ? "Yes" : "No"}`))
        .append(new ElementCreator("p").text(`Birth Date: ${new Date(resource.birthDate).toLocaleDateString()}`));


    creator
        .append(new ElementCreator("button").text("Edit").listener('click', () => {
            edit(resource);
        }))
        .append(new ElementCreator("button").text("Remove").listener('click', () => {
            /* Task 3: Call the delete endpoint asynchronously using either an XMLHttpRequest
               or the Fetch API. Once the call returns successfully, remove the resource from
               the DOM using the call to remove(...) below. */
        fetch(`/api/resources/${resource.id}`, {
                method: 'DELETE'
            })
            .then(response => {
                if (response.ok) {
                    remove(resource);
                } else {
                    alert("Failed to delete resource on server.");
                }
            })
            .catch(error => {
                console.error("Error deleting resource:", error);
                alert("An error occurred while deleting the resource.");
            });
        }));


    const parent = document.querySelector('main');

    if (sibling) {
        creator.replace(parent, sibling);
    } else {
        creator.insertBefore(parent, document.querySelector('#bottom'));
    }
        
}

function edit(resource) {
    const formCreator = new ElementCreator("form")
        .id(resource.idforDOM)
        .append(new ElementCreator("h3").text("Edit " + resource.name));
    
    /* Task 4 - Part 1: Instead of the name property, add the properties your resource has here!
       The label and input element used here are just an example of how you can edit a
       property of a resource, in the case of our example property name this is a label and an
       input field. Also, we assign the input field a unique id attribute to be able to identify
       it easily later when the user saves the edited data (see Task 4 - Part 2 below). 
    */

    formCreator
        .append(new ElementCreator("label").text("Name").with("for", "edit-name"))
        .append(new ElementCreator("input").id("edit-name").with("type", "text").with("value", resource.name))

        .append(new ElementCreator("label").text("Age").with("for", "edit-age"))
        .append(new ElementCreator("input").id("edit-age").with("type", "number").with("value", resource.age))

        .append(new ElementCreator("label").text("Is Student").with("for", "edit-isStudent"))
        .append(new ElementCreator("input").id("edit-isStudent").with("type", "checkbox").with("checked", resource.isStudent))

        .append(new ElementCreator("label").text("Birth Date").with("for", "edit-birthDate"))
        .append(new ElementCreator("input").id("edit-birthDate").with("type", "date").with("value", new Date(resource.birthDate).toISOString().split('T')[0]));

    //  save
    formCreator
        .append(new ElementCreator("button").text("Save").listener('click', (event) => {
            event.preventDefault();

            /* The user saves the resource.
               Task 4 - Part 2: We manually set the edited values from the input elements to the resource object. 
               Again, this code here is just an example of how the name of our example resource can be obtained
               and set in to the resource. The idea is that you handle your own properties here.
            */
            resource.name = document.getElementById("edit-name").value;
            resource.age = Number(document.getElementById("edit-age").value);
            resource.isStudent = document.getElementById("edit-isStudent").checked;
            resource.birthDate = document.getElementById("edit-birthDate").value;

            /* Task 4 - Part 3: Call the update endpoint asynchronously. Once the call returns successfully,
               use the code below to remove the form we used for editing and again render 
               the resource in the list.
            */
                        fetch(`/api/resources/${resource.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(resource)
            })
            .then(response => {
                if (response.ok) {
                    add(resource, document.getElementById(resource.idforDOM));
                } else {
                    alert("Failed to update resource.");
                }
            })
            .catch(error => {
                console.error("Error updating resource:", error);
                alert("An error occurred while updating the resource.");
            });
        }))
        .replace(document.querySelector('main'), document.getElementById(resource.idforDOM));
}

function remove(resource) {
    document.getElementById(resource.idforDOM).remove();
}

/* Task 5 - Create a new resource is very similar to updating a resource. First, you add
   an empty form to the DOM with the exact same fields you used to edit a resource.
   Instead of PUTing the resource to the server, you POST it and add the resource that
   the server returns to the DOM (Remember, the resource returned by the server is the
    one that contains an id).
 */
function create() {
    const formCreator = new ElementCreator("form")
        .id("create-form")
        .append(new ElementCreator("h3").text("Create New Resource"));

    formCreator
        .append(new ElementCreator("label").text("Name").with("for", "create-name"))
        .append(new ElementCreator("input").id("create-name").with("type", "text"))

        .append(new ElementCreator("label").text("Age").with("for", "create-age"))
        .append(new ElementCreator("input").id("create-age").with("type", "number"))

        .append(new ElementCreator("label").text("Is Student").with("for", "create-isStudent"))
        .append(new ElementCreator("input").id("create-isStudent").with("type", "checkbox"))

        .append(new ElementCreator("label").text("Birth Date").with("for", "create-birthDate"))
        .append(new ElementCreator("input").id("create-birthDate").with("type", "date"));

    formCreator
        .append(new ElementCreator("button").text("Create").listener('click', (event) => {
            event.preventDefault();

            const newResource = {
                name: document.getElementById("create-name").value,
                age: Number(document.getElementById("create-age").value),
                isStudent: document.getElementById("create-isStudent").checked,
                birthDate: document.getElementById("create-birthDate").value
            };

            fetch("/api/resources", {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newResource)
            })
            .then(response => response.json())
            .then(created => {
                add(Object.assign(new Resource(), created));
                document.getElementById("create-form").remove();
            })
            .catch(error => {
                console.error("Error creating resource:", error);
                alert("Failed to create resource.");
            });
        }))
        .insertBefore(document.querySelector("main"), document.querySelector("#bottom"));
}

document.addEventListener("DOMContentLoaded", function (event) {
    fetch("/api/resources")
        .then(response => response.json())
        .then(resources => {
            for (const resource of resources) {
                add(Object.assign(new Resource(), resource));
            }
        });

    //  "Create"
    new ElementCreator("button")
        .text("Create New Resource")
        .listener("click", () => {
            if (!document.getElementById("create-form")) {
                create();
            }
        })
        .insertBefore(document.querySelector("main"), document.querySelector("#bottom"));
});

